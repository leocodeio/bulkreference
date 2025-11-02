# Wasabi Storage Integration Guide

This project includes a complete Wasabi object storage integration using the AWS SDK v3 (since Wasabi is S3-compatible).

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

This will install:
- `@aws-sdk/client-s3` - S3 client for Wasabi
- `@aws-sdk/lib-storage` - For multipart uploads
- `@aws-sdk/s3-request-presigner` - For generating presigned URLs
- `dotenv` - For environment variable management

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your Wasabi credentials:

```bash
cp .env.example .env
```

Edit `.env` with your Wasabi details:

```env
WASABI_ACCESS_KEY=your_access_key_here
WASABI_SECRET_KEY=your_secret_key_here
WASABI_REGION=ap-south-1
WASABI_ENDPOINT=https://s3.ap-south-1.wasabisys.com
WASABI_BUCKET=your-bucket-name
WASABI_FOLDER=uploads/
```

### 3. Find Your Wasabi Details

#### Access Keys:
1. Log into [Wasabi Console](https://console.wasabisys.com)
2. Go to **Access Keys** (in the left sidebar)
3. Create a new access key or use existing one
4. Copy the **Access Key** and **Secret Key**

#### Region & Endpoint:
1. Go to **Buckets** in Wasabi Console
2. Click on your bucket
3. Look for the **Region** field
4. Use the corresponding endpoint from this table:

| Region | Endpoint URL |
|--------|-------------|
| US East 1 (N. Virginia) | `https://s3.us-east-1.wasabisys.com` |
| US East 2 (N. Virginia 2) | `https://s3.us-east-2.wasabisys.com` |
| US Central 1 (Texas) | `https://s3.us-central-1.wasabisys.com` |
| US West 1 (Oregon) | `https://s3.us-west-1.wasabisys.com` |
| EU Central 1 (Amsterdam) | `https://s3.eu-central-1.wasabisys.com` |
| EU West 1 (London) | `https://s3.eu-west-1.wasabisys.com` |
| AP Northeast 1 (Tokyo) | `https://s3.ap-northeast-1.wasabisys.com` |
| AP Southeast 1 (Singapore) | `https://s3.ap-southeast-1.wasabisys.com` |
| AP South 1 (Mumbai) | `https://s3.ap-south-1.wasabisys.com` |
| CA Central 1 (Toronto) | `https://s3.ca-central-1.wasabisys.com` |

### 4. Run Demo

```bash
npm run wasabi:demo
```

## 📚 API Reference

### Import Functions

```javascript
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
```

### Functions

#### `uploadFile(filePath, fileName, metadata)`
Upload a file to Wasabi (for smaller files).

```javascript
const result = await uploadFile(
  './myfile.pdf',
  'document.pdf',
  { author: 'John Doe', department: 'Engineering' }
);
// Returns: { success: true, key: 'uploads/document.pdf', etag: '...', url: '...' }
```

#### `uploadLargeFile(filePath, fileName, onProgress)`
Upload large files with multipart upload and progress tracking.

```javascript
const result = await uploadLargeFile(
  './large-video.mp4',
  'video.mp4',
  (progress) => {
    console.log(`${progress.loaded} / ${progress.total} bytes`);
  }
);
```

#### `downloadFile(fileName)`
Download a file from Wasabi.

```javascript
const buffer = await downloadFile('document.pdf');
// Returns: Buffer containing file data
```

#### `listFiles(prefix)`
List all files in the Wasabi bucket/folder.

```javascript
const files = await listFiles('uploads/');
// Returns: [{ key, size, lastModified, etag, url }, ...]
```

#### `deleteFile(fileName)`
Delete a file from Wasabi.

```javascript
const result = await deleteFile('document.pdf');
// Returns: { success: true, key: 'uploads/document.pdf' }
```

#### `generatePresignedUploadUrl(fileName, expiresIn)`
Generate a presigned URL for browser-based uploads (secure).

```javascript
const url = await generatePresignedUploadUrl('photo.jpg', 300);
// Use this URL in frontend to upload directly to Wasabi
```

#### `generatePresignedDownloadUrl(fileName, expiresIn)`
Generate a presigned URL for secure downloads.

```javascript
const url = await generatePresignedDownloadUrl('document.pdf', 3600);
// Share this URL with users for temporary access
```

#### `fileExists(fileName)`
Check if a file exists in Wasabi.

```javascript
const exists = await fileExists('document.pdf');
// Returns: true or false
```

## 🎯 Usage Examples

### Example 1: Simple File Upload

```javascript
import { uploadFile } from './index.js';

async function uploadDocument() {
  try {
    const result = await uploadFile(
      './report.pdf',
      'monthly-report.pdf',
      { month: 'January', year: '2025' }
    );
    console.log('Uploaded:', result.url);
  } catch (error) {
    console.error('Upload failed:', error);
  }
}
```

### Example 2: Browser Upload with Presigned URL

**Backend (Node.js):**
```javascript
import express from 'express';
import { generatePresignedUploadUrl } from './index.js';

const app = express();

app.get('/api/upload-url', async (req, res) => {
  const fileName = req.query.fileName;
  const url = await generatePresignedUploadUrl(fileName, 300);
  res.json({ uploadUrl: url });
});
```

**Frontend (React):**
```javascript
async function handleFileUpload(file) {
  // Get presigned URL from backend
  const response = await fetch(`/api/upload-url?fileName=${file.name}`);
  const { uploadUrl } = await response.json();
  
  // Upload directly to Wasabi
  await fetch(uploadUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type
    }
  });
  
  console.log('Upload successful!');
}
```

### Example 3: List and Display Files

```javascript
import { listFiles } from './index.js';

async function displayFiles() {
  const files = await listFiles();
  
  files.forEach(file => {
    console.log(`${file.key}`);
    console.log(`  Size: ${(file.size / 1024).toFixed(2)} KB`);
    console.log(`  Modified: ${file.lastModified}`);
    console.log(`  URL: ${file.url}`);
  });
}
```

### Example 4: Large File Upload with Progress

```javascript
import { uploadLargeFile } from './index.js';

async function uploadVideo() {
  await uploadLargeFile(
    './my-video.mp4',
    'presentation.mp4',
    (progress) => {
      const percent = Math.round((progress.loaded / progress.total) * 100);
      console.log(`Upload progress: ${percent}%`);
    }
  );
}
```

## 🔐 Security Best Practices

1. **Never expose credentials in frontend code**
   - Keep `.env` file secure and never commit it to git
   - Use presigned URLs for browser uploads/downloads

2. **Use presigned URLs for client-side operations**
   ```javascript
   // Backend generates URL
   const uploadUrl = await generatePresignedUploadUrl('file.jpg', 300);
   
   // Frontend uses URL (no credentials needed)
   await fetch(uploadUrl, { method: 'PUT', body: file });
   ```

3. **Set appropriate CORS policies in Wasabi Console**
   - Go to your bucket settings
   - Add CORS configuration for your domain

4. **Use IAM policies to limit access**
   - Create dedicated access keys with minimal permissions
   - Only allow necessary operations (e.g., PutObject, GetObject)

## 🛠️ Integration with Express Backend

```javascript
import express from 'express';
import multer from 'multer';
import { uploadFile, listFiles, generatePresignedDownloadUrl } from './index.js';

const app = express();
const upload = multer({ dest: 'temp/' });

// Upload endpoint
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    const result = await uploadFile(
      req.file.path,
      req.file.originalname
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// List files endpoint
app.get('/api/files', async (req, res) => {
  try {
    const files = await listFiles();
    res.json(files);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get download URL endpoint
app.get('/api/download/:fileName', async (req, res) => {
  try {
    const url = await generatePresignedDownloadUrl(req.params.fileName, 3600);
    res.json({ downloadUrl: url });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));
```

## 🐛 Troubleshooting

### Error: "The AWS Access Key Id you provided does not exist"
- Double-check your `WASABI_ACCESS_KEY` in `.env`
- Ensure the access key is active in Wasabi Console

### Error: "SignatureDoesNotMatch"
- Verify your `WASABI_SECRET_KEY` is correct
- Check that `WASABI_ENDPOINT` matches your bucket's region

### Error: "NoSuchBucket"
- Confirm `WASABI_BUCKET` name is correct
- Ensure the bucket exists in the correct region

### CORS Errors (from browser)
- Add CORS policy in Wasabi Console:
  ```json
  {
    "CORSRules": [
      {
        "AllowedOrigins": ["*"],
        "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
        "AllowedHeaders": ["*"],
        "MaxAgeSeconds": 3000
      }
    ]
  }
  ```

## 📖 Additional Resources

- [Wasabi Documentation](https://docs.wasabi.com)
- [Wasabi Service URLs](https://docs.wasabi.com/docs/wasabi-service-urls)
- [AWS SDK for JavaScript v3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
- [S3 API Reference](https://docs.aws.amazon.com/AmazonS3/latest/API/Welcome.html)

## 🤝 Support

For issues with:
- **Wasabi service**: Contact [Wasabi Support](https://wasabi.com/support/)
- **This integration**: Check the code comments and examples above
