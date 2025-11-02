# Quick Start Guide - Wasabi Integration

## 🚀 Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Wasabi Credentials

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Fill in your Wasabi credentials in `.env`:
```env
WASABI_ACCESS_KEY=your_access_key_here
WASABI_SECRET_KEY=your_secret_key_here
WASABI_REGION=ap-south-1
WASABI_ENDPOINT=https://s3.ap-south-1.wasabisys.com
WASABI_BUCKET=your-bucket-name
WASABI_FOLDER=uploads/
```

### 3. Test the Integration

#### Option A: Run the Demo Script
```bash
npm run wasabi:demo
```

This will:
- List files in your bucket
- Check if files exist
- Generate sample presigned URLs

#### Option B: Run the API Server
```bash
npm run wasabi:server
```

Server will start on `http://localhost:3001` with endpoints:
- `GET /api/health` - Health check
- `POST /api/upload` - Upload files
- `GET /api/files` - List all files
- `GET /api/download/:fileName` - Get download URL
- `DELETE /api/files/:fileName` - Delete file

### 4. Use in Your React App

#### Method 1: Import the React Component

Add to your `App.tsx`:
```tsx
import WasabiFileManager from './components/WasabiFileManager';

function App() {
  return (
    <div>
      <WasabiFileManager />
    </div>
  );
}
```

#### Method 2: Use the API Functions Directly

```javascript
import { uploadFile, listFiles } from './index.js';

// In your code
const files = await listFiles();
const result = await uploadFile('./myfile.pdf', 'document.pdf');
```

## 📁 File Structure

```
.
├── index.js                          # Core Wasabi functions
├── server.js                         # Express API server
├── src/
│   └── components/
│       └── WasabiFileManager.tsx    # React component example
├── .env                              # Your credentials (create this)
├── .env.example                      # Template for credentials
├── WASABI_SETUP.md                   # Detailed documentation
└── package.json                      # Dependencies
```

## 🔑 Key Functions Available

### Backend (Node.js)

From `index.js`:
```javascript
import {
  uploadFile,              // Upload small files
  uploadLargeFile,         // Upload large files with progress
  downloadFile,            // Download files
  listFiles,              // List all files
  deleteFile,             // Delete a file
  generatePresignedUploadUrl,   // Get URL for browser upload
  generatePresignedDownloadUrl, // Get URL for downloads
  fileExists,             // Check if file exists
  wasabiClient            // Direct S3 client access
} from './index.js';
```

### Frontend (React)

From `WasabiFileManager.tsx`:
- File upload with progress bar
- File listing and display
- File download via presigned URLs
- File deletion with confirmation
- Real-time file size and date formatting

## 🌐 API Endpoints Reference

### Upload File (Server-side)
```bash
POST http://localhost:3001/api/upload
Content-Type: multipart/form-data

# Body:
file: [binary file data]
author: "John Doe"
description: "My document"
```

### Get Presigned Upload URL (Browser-side)
```bash
GET http://localhost:3001/api/upload-url?fileName=test.jpg&expiresIn=300

# Response:
{
  "success": true,
  "uploadUrl": "https://s3.ap-south-1.wasabisys.com/...",
  "fileName": "test.jpg",
  "expiresIn": 300
}
```

### List Files
```bash
GET http://localhost:3001/api/files

# Response:
{
  "success": true,
  "count": 5,
  "files": [
    {
      "key": "uploads/file1.pdf",
      "size": 1024567,
      "lastModified": "2025-11-02T10:30:00Z",
      "etag": "\"abc123\"",
      "url": "https://..."
    }
  ]
}
```

### Get Download URL
```bash
GET http://localhost:3001/api/download/myfile.pdf?expiresIn=3600

# Response:
{
  "success": true,
  "downloadUrl": "https://s3.ap-south-1.wasabisys.com/...",
  "fileName": "myfile.pdf",
  "expiresIn": 3600
}
```

### Delete File
```bash
DELETE http://localhost:3001/api/files/myfile.pdf

# Response:
{
  "success": true,
  "message": "File deleted successfully",
  "key": "uploads/myfile.pdf"
}
```

## 🧪 Testing with cURL

```bash
# Upload a file
curl -X POST http://localhost:3001/api/upload \
  -F "file=@/path/to/your/file.pdf" \
  -F "author=John Doe"

# List files
curl http://localhost:3001/api/files

# Get download URL
curl http://localhost:3001/api/download/file.pdf

# Delete file
curl -X DELETE http://localhost:3001/api/files/file.pdf
```

## 🐛 Common Issues

### "Access Denied" Error
- Check your `WASABI_ACCESS_KEY` and `WASABI_SECRET_KEY`
- Verify the keys are active in Wasabi Console

### "SignatureDoesNotMatch" Error
- Verify `WASABI_ENDPOINT` matches your bucket region
- Check for extra spaces in `.env` file

### "NoSuchBucket" Error
- Confirm `WASABI_BUCKET` name is correct
- Ensure bucket exists in the correct region

### CORS Errors (Browser)
Add CORS policy in Wasabi Console:
1. Go to your bucket
2. Click "Settings" → "CORS"
3. Add this configuration:
```json
{
  "CORSRules": [{
    "AllowedOrigins": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3000
  }]
}
```

## 📚 Next Steps

- Read `WASABI_SETUP.md` for detailed documentation
- Customize `WasabiFileManager.tsx` for your UI needs
- Add authentication to your API endpoints
- Implement file type restrictions
- Add image preview functionality
- Set up proper error handling and logging

## 🔗 Useful Links

- [Wasabi Console](https://console.wasabisys.com)
- [Wasabi Documentation](https://docs.wasabi.com)
- [AWS SDK v3 Documentation](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)

## 💡 Tips

1. **Use presigned URLs for browser uploads** - More secure and doesn't route through your server
2. **Monitor your Wasabi usage** - Check the console regularly
3. **Set appropriate file size limits** - Prevent abuse
4. **Implement authentication** - Don't expose API endpoints publicly without auth
5. **Use environment-specific endpoints** - Different endpoints for dev/staging/production
