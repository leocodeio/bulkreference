import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Initialize Wasabi S3 Client
const wasabiClient = new S3Client({
  region: process.env.WASABI_REGION || "ap-south-1",
  endpoint:
    process.env.WASABI_ENDPOINT || "https://s3.ap-south-1.wasabisys.com",
  credentials: {
    accessKeyId: process.env.WASABI_ACCESS_KEY,
    secretAccessKey: process.env.WASABI_SECRET_KEY,
  },
  forcePathStyle: true, // Important for Wasabi compatibility
});

const BUCKET_NAME = process.env.WASABI_BUCKET;
const FOLDER_PREFIX = process.env.WASABI_FOLDER || "uploads/";

/**
 * Upload a file to Wasabi (Simple upload for smaller files)
 * @param {string} filePath - Local file path
 * @param {string} fileName - Destination file name in Wasabi
 * @param {object} metadata - Optional metadata
 * @returns {Promise<object>} Upload result
 */
export async function uploadFile(filePath, fileName, metadata = {}) {
  try {
    const fileStats = await stat(filePath);
    const fileStream = createReadStream(filePath);
    const key = `${FOLDER_PREFIX}${fileName}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: fileStream,
      Metadata: metadata,
      ContentLength: fileStats.size,
    });

    const result = await wasabiClient.send(command);

    console.log(`✅ File uploaded successfully: ${key}`);
    console.log(`ETag: ${result.ETag}`);

    return {
      success: true,
      key,
      etag: result.ETag,
      url: `${process.env.WASABI_ENDPOINT}/${BUCKET_NAME}/${key}`,
    };
  } catch (error) {
    console.error("❌ Upload failed:", error.message);
    throw error;
  }
}

/**
 * Upload large files with multipart upload and progress tracking
 * @param {string} filePath - Local file path
 * @param {string} fileName - Destination file name in Wasabi
 * @param {function} onProgress - Progress callback
 * @returns {Promise<object>} Upload result
 */
export async function uploadLargeFile(filePath, fileName, onProgress = null) {
  try {
    const fileStream = createReadStream(filePath);
    const key = `${FOLDER_PREFIX}${fileName}`;

    const upload = new Upload({
      client: wasabiClient,
      params: {
        Bucket: BUCKET_NAME,
        Key: key,
        Body: fileStream,
      },
      queueSize: 4, // Concurrent uploads
      partSize: 1024 * 1024 * 5, // 5MB parts
      leavePartsOnError: false,
    });

    // Track upload progress
    upload.on("httpUploadProgress", (progress) => {
      const percentComplete = Math.round(
        (progress.loaded / progress.total) * 100
      );
      console.log(
        `Upload Progress: ${percentComplete}% (${progress.loaded}/${progress.total} bytes)`
      );

      if (onProgress) {
        onProgress(progress);
      }
    });

    const result = await upload.done();

    console.log(`✅ Large file uploaded successfully: ${key}`);

    return {
      success: true,
      key,
      etag: result.ETag,
      url: `${process.env.WASABI_ENDPOINT}/${BUCKET_NAME}/${key}`,
    };
  } catch (error) {
    console.error("❌ Large file upload failed:", error.message);
    throw error;
  }
}

/**
 * Download a file from Wasabi
 * @param {string} fileName - File name in Wasabi
 * @returns {Promise<Buffer>} File content as buffer
 */
export async function downloadFile(fileName) {
  try {
    const key = `${FOLDER_PREFIX}${fileName}`;

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const response = await wasabiClient.send(command);

    // Convert stream to buffer
    const buffer = await response.Body.transformToByteArray();

    console.log(`✅ File downloaded successfully: ${key}`);
    console.log(`Size: ${buffer.length} bytes`);
    console.log(`Content-Type: ${response.ContentType}`);
    console.log(`Metadata:`, response.Metadata);

    return buffer;
  } catch (error) {
    if (error.name === "NoSuchKey") {
      console.error("❌ File does not exist:", fileName);
    } else {
      console.error("❌ Download failed:", error.message);
    }
    throw error;
  }
}

/**
 * List all files in the Wasabi folder
 * @param {string} prefix - Optional prefix to filter files
 * @returns {Promise<Array>} Array of file objects
 */
export async function listFiles(prefix = FOLDER_PREFIX) {
  try {
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: prefix,
    });

    const response = await wasabiClient.send(command);
    console.log("response", response);

    const files =
      response.Contents?.map((obj) => ({
        key: obj.Key,
        size: obj.Size,
        lastModified: obj.LastModified,
        etag: obj.ETag,
        url: `${process.env.WASABI_ENDPOINT}/${BUCKET_NAME}/${obj.Key}`,
      })) || [];

    console.log(`✅ Found ${files.length} files`);

    return files;
  } catch (error) {
    console.error("❌ List files failed:", error.message);
    throw error;
  }
}

/**
 * Delete a file from Wasabi
 * @param {string} fileName - File name to delete
 * @returns {Promise<object>} Delete result
 */
export async function deleteFile(fileName) {
  try {
    const key = `${FOLDER_PREFIX}${fileName}`;

    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    await wasabiClient.send(command);

    console.log(`✅ File deleted successfully: ${key}`);

    return {
      success: true,
      key,
    };
  } catch (error) {
    console.error("❌ Delete failed:", error.message);
    throw error;
  }
}

/**
 * Generate a presigned URL for secure file upload from browser
 * @param {string} fileName - File name for upload
 * @param {number} expiresIn - URL expiration in seconds (default: 5 minutes)
 * @returns {Promise<string>} Presigned URL
 */
export async function generatePresignedUploadUrl(fileName, expiresIn = 300) {
  try {
    const key = `${FOLDER_PREFIX}${fileName}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const presignedUrl = await getSignedUrl(wasabiClient, command, {
      expiresIn,
    });

    console.log(`✅ Presigned upload URL generated for: ${key}`);
    console.log(`Expires in: ${expiresIn} seconds`);

    return presignedUrl;
  } catch (error) {
    console.error("❌ Failed to generate presigned URL:", error.message);
    throw error;
  }
}

/**
 * Generate a presigned URL for secure file download
 * @param {string} fileName - File name to download
 * @param {number} expiresIn - URL expiration in seconds (default: 5 minutes)
 * @returns {Promise<string>} Presigned URL
 */
export async function generatePresignedDownloadUrl(fileName, expiresIn = 300) {
  try {
    const key = `${FOLDER_PREFIX}${fileName}`;

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const presignedUrl = await getSignedUrl(wasabiClient, command, {
      expiresIn,
    });

    console.log(`✅ Presigned download URL generated for: ${key}`);
    console.log(`Expires in: ${expiresIn} seconds`);

    return presignedUrl;
  } catch (error) {
    console.error(
      "❌ Failed to generate presigned download URL:",
      error.message
    );
    throw error;
  }
}

/**
 * Check if a file exists in Wasabi
 * @param {string} fileName - File name to check
 * @returns {Promise<boolean>} True if file exists
 */
export async function fileExists(fileName) {
  try {
    const key = `${FOLDER_PREFIX}${fileName}`;

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    await wasabiClient.send(command);
    return true;
  } catch (error) {
    if (error.name === "NoSuchKey") {
      return false;
    }
    throw error;
  }
}

// Example usage demonstration
async function demo() {
  console.log("🚀 Wasabi Storage Interface Demo\n");

  try {
    // 1. List existing files
    console.log("📂 Listing files...");
    const files = await listFiles();
    files.forEach((file) => {
      console.log(`  - ${file.key} (${file.size} bytes)`);
    });
    console.log();

    // 2. Check if file exists
    console.log("🔍 Checking if file exists...");
    const exists = await fileExists("test.txt");
    console.log(`  File exists: ${exists}\n`);

    // 3. Generate presigned upload URL (for browser-based uploads)
    console.log("🔗 Generating presigned upload URL...");
    const uploadUrl = await generatePresignedUploadUrl("test-upload.txt", 300);
    console.log(`  URL: ${uploadUrl.substring(0, 100)}...\n`);

    // 4. Generate presigned download URL
    console.log("🔗 Generating presigned download URL...");
    const downloadUrl = await generatePresignedDownloadUrl("test.txt", 300);
    console.log(`  URL: ${downloadUrl.substring(0, 100)}...\n`);

    console.log("✅ Demo completed successfully!");
  } catch (error) {
    console.error("❌ Demo failed:", error.message);
  }
}

// Run demo if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  // demo();
  const files = await listFiles();
  console.log("files", files);
}

// Export client for advanced usage
export { wasabiClient };
