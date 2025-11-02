import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { unlink } from 'fs/promises';
import {
  uploadFile,
  uploadLargeFile,
  downloadFile,
  listFiles,
  deleteFile,
  generatePresignedUploadUrl,
  generatePresignedDownloadUrl,
  fileExists,
  wasabiClient
} from './index.js';
import { PutObjectCommand } from '@aws-sdk/client-s3';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());

// Configure multer for temporary file storage
const upload = multer({
  dest: 'temp/',
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max file size
  }
});

// Raw body parser for binary uploads
const rawParser = express.raw({ limit: '100mb', type: '*/*' });

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Wasabi Storage API' });
});

/**
 * Upload file endpoint (accepts raw file content or multipart)
 * POST /api/upload?fileName=myfile.txt
 * 
 * Methods:
 * 1. Raw body: curl -X POST --data-binary @file.txt "http://localhost:3001/api/upload?fileName=myfile.txt"
 * 2. Multipart: curl -X POST -F "file=@file.txt" http://localhost:3001/api/upload
 */
app.post('/api/upload', rawParser, upload.single('file'), async (req, res) => {
  try {
    let fileName;
    let fileContent;
    let fileSize;

    // Method 1: Raw file content from request body
    if (req.query.fileName && !req.file) {
      fileName = req.query.fileName;
      fileContent = req.body; // Raw buffer data
      fileSize = Buffer.byteLength(fileContent);

      // Validate
      if (fileSize === 0) {
        return res.status(400).json({ error: 'Empty file or no content provided' });
      }

      try {
        const key = `${process.env.WASABI_FOLDER || 'uploads/'}${fileName}`;
        
        const command = new PutObjectCommand({
          Bucket: process.env.WASABI_BUCKET,
          Key: key,
          Body: fileContent,
          ContentLength: fileSize,
        });

        const result = await wasabiClient.send(command);

        return res.json({
          success: true,
          message: 'File uploaded successfully',
          file: {
            name: fileName,
            size: fileSize,
            key,
            etag: result.ETag,
            url: `${process.env.WASABI_ENDPOINT}/${process.env.WASABI_BUCKET}/${key}`,
          }
        });
      } catch (error) {
        console.error('Direct upload error:', error);
        throw error;
      }
    }

    // Method 2: Multipart form data (file from form)
    if (req.file) {
      fileName = req.file.originalname;
      fileSize = req.file.size;

      // Extract metadata from request body
      const metadata = {};
      if (req.body.author) metadata.author = req.body.author;
      if (req.body.description) metadata.description = req.body.description;

      // Determine if it's a large file (> 5MB)
      const isLargeFile = fileSize > 5 * 1024 * 1024;

      let result;
      if (isLargeFile) {
        // Use multipart upload for large files
        result = await uploadLargeFile(
          req.file.path,
          fileName,
          (progress) => {
            console.log(`Upload progress: ${progress.loaded}/${progress.total}`);
          }
        );
      } else {
        // Simple upload for smaller files
        result = await uploadFile(
          req.file.path,
          fileName,
          metadata
        );
      }

      // Clean up temporary file
      await unlink(req.file.path);

      return res.json({
        success: true,
        message: 'File uploaded successfully',
        file: {
          name: fileName,
          size: fileSize,
          ...result
        }
      });
    }

    return res.status(400).json({ error: 'No file provided. Use --data-binary or -F flag' });

  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up temp file on error
    if (req.file?.path) {
      try {
        await unlink(req.file.path);
      } catch (e) {
        console.error('Failed to delete temp file:', e);
      }
    }
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get presigned upload URL (for browser-based direct uploads)
 * GET /api/upload-url?fileName=example.jpg&expiresIn=300
 */
app.get('/api/upload-url', async (req, res) => {
  try {
    const { fileName, expiresIn } = req.query;

    if (!fileName) {
      return res.status(400).json({ error: 'fileName is required' });
    }

    const expires = parseInt(expiresIn) || 300; // Default 5 minutes
    const uploadUrl = await generatePresignedUploadUrl(fileName, expires);

    res.json({
      success: true,
      uploadUrl,
      fileName,
      expiresIn: expires
    });

  } catch (error) {
    console.error('Presigned URL generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * List all files
 * GET /api/files?prefix=uploads/
 */
app.get('/api/files', async (req, res) => {
  try {
    const { prefix } = req.query;
    const files = await listFiles(prefix);

    res.json({
      success: true,
      count: files.length,
      files
    });

  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Add JSON parser for other routes
app.use(express.json());

/**
 * Get presigned download URL
 * GET /api/download/:fileName?expiresIn=3600
 */
app.get('/api/download/:fileName', async (req, res) => {
  try {
    const { fileName } = req.params;
    const { expiresIn } = req.query;

    // Check if file exists
    const exists = await fileExists(fileName);
    if (!exists) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }

    const expires = parseInt(expiresIn) || 3600; // Default 1 hour
    const downloadUrl = await generatePresignedDownloadUrl(fileName, expires);

    res.json({
      success: true,
      downloadUrl,
      fileName,
      expiresIn: expires
    });

  } catch (error) {
    console.error('Download URL generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Check if file exists
 * GET /api/exists/:fileName
 */
app.get('/api/exists/:fileName', async (req, res) => {
  try {
    const { fileName } = req.params;
    const exists = await fileExists(fileName);

    res.json({
      success: true,
      fileName,
      exists
    });

  } catch (error) {
    console.error('File existence check error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Delete file
 * DELETE /api/files/:fileName
 */
app.delete('/api/files/:fileName', async (req, res) => {
  try {
    const { fileName } = req.params;

    // Check if file exists
    const exists = await fileExists(fileName);
    if (!exists) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }

    const result = await deleteFile(fileName);

    res.json({
      success: true,
      message: 'File deleted successfully',
      ...result
    });

  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Download file directly (proxy through server)
 * GET /api/direct-download/:fileName
 */
app.get('/api/direct-download/:fileName', async (req, res) => {
  try {
    const { fileName } = req.params;

    // Check if file exists
    const exists = await fileExists(fileName);
    if (!exists) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }

    // Download file from Wasabi
    const buffer = await downloadFile(fileName);

    // Set appropriate headers
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', buffer.length);

    // Send file
    res.send(buffer);

  } catch (error) {
    console.error('Direct download error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Wasabi Storage API Server running on http://localhost:${PORT}`);
  console.log(`\n📚 Available Endpoints:\n`);
  
  console.log(`1️⃣  Health Check`);
  console.log(`   GET /api/health`);
  console.log(`   curl http://localhost:${PORT}/api/health\n`);
  
  console.log(`2️⃣  List All Files`);
  console.log(`   GET /api/files?prefix=rog/`);
  console.log(`   curl "http://localhost:${PORT}/api/files?prefix=rog/"\n`);
  
  console.log(`3️⃣  Get Presigned Upload URL`);
  console.log(`   GET /api/upload-url?fileName=test.txt&expiresIn=300`);
  console.log(`   curl "http://localhost:${PORT}/api/upload-url?fileName=test.txt&expiresIn=300"\n`);
  
  console.log(`4️⃣  Upload File (Raw Content)`);
  console.log(`   POST /api/upload?fileName=myfile.txt`);
  console.log(`   curl -X POST --data-binary "Hello World" "http://localhost:${PORT}/api/upload?fileName=test.txt"\n`);
  console.log(`   Or from file: curl -X POST --data-binary @file.txt "http://localhost:${PORT}/api/upload?fileName=myfile.txt"\n`);
  
  console.log(`5️⃣  Get Presigned Download URL`);
  console.log(`   GET /api/download/:fileName?expiresIn=3600`);
  console.log(`   curl "http://localhost:${PORT}/api/download/test.txt?expiresIn=3600"\n`);
  
  console.log(`6️⃣  Direct Download (Proxy)`);
  console.log(`   GET /api/direct-download/:fileName`);
  console.log(`   curl "http://localhost:${PORT}/api/direct-download/test.txt" -o test.txt\n`);
  
  console.log(`7️⃣  Check If File Exists`);
  console.log(`   GET /api/exists/:fileName`);
  console.log(`   curl "http://localhost:${PORT}/api/exists/test.txt"\n`);
  
  console.log(`8️⃣  Delete File`);
  console.log(`   DELETE /api/files/:fileName`);
  console.log(`   curl -X DELETE "http://localhost:${PORT}/api/files/test.txt"\n`);
  
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`📝 Example Workflows:\n`);
  
  console.log(`💾 Upload & Download Workflow:`);
  console.log(`# 1. Upload file with direct content`);
  console.log(`curl -X POST --data-binary "Hello World" "http://localhost:${PORT}/api/upload?fileName=hello.txt"\n`);
  console.log(`# 2. List files`);
  console.log(`curl "http://localhost:${PORT}/api/files"\n`);
  console.log(`# 3. Get download URL`);
  console.log(`curl "http://localhost:${PORT}/api/download/hello.txt" | jq .downloadUrl\n`);
  
  console.log(`📤 Presigned URL Upload Workflow:`);
  console.log(`# 1. Get upload URL`);
  console.log(`curl "http://localhost:${PORT}/api/upload-url?fileName=myfile.txt" | jq .uploadUrl\n`);
  console.log(`# 2. Upload using presigned URL (replace with URL from step 1)`);
  console.log(`curl -X PUT --data-binary "file content here" "UPLOAD_URL_FROM_STEP_1"\n`);
  console.log(`# 3. List files`);
  console.log(`curl "http://localhost:${PORT}/api/files"\n`);
  
  console.log(`📁 File Management Workflow:`);
  console.log(`# 1. Check if file exists`);
  console.log(`curl "http://localhost:${PORT}/api/exists/hello.txt"\n`);
  console.log(`# 2. Delete file`);
  console.log(`curl -X DELETE "http://localhost:${PORT}/api/files/hello.txt"\n`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});

export default app;
