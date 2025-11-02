# Wasabi Storage Server

Backend server for Wasabi object storage integration with ROG Creator Website.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your Wasabi credentials:

```env
WASABI_ACCESS_KEY=your_access_key_here
WASABI_SECRET_KEY=your_secret_key_here
WASABI_REGION=ap-south-1
WASABI_ENDPOINT=https://s3.ap-south-1.wasabisys.com
WASABI_BUCKET=your-bucket-name
WASABI_FOLDER=uploads/
PORT=3001
```

### 3. Run the Server

```bash
# Production mode
npm start

# Development mode (with auto-reload)
npm run dev

# Test with demo
npm run demo
```

## 📁 Files

- `index.js` - Core Wasabi storage interface functions
- `server.js` - Express REST API server
- `.env.example` - Environment variables template
- `temp/` - Temporary upload directory (auto-created)

## 🔌 API Endpoints

Server runs on `http://localhost:3001` by default.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/upload` | Upload file (multipart) |
| GET | `/api/upload-url` | Get presigned upload URL |
| GET | `/api/files` | List all files |
| GET | `/api/download/:fileName` | Get download URL |
| GET | `/api/direct-download/:fileName` | Download file directly |
| GET | `/api/exists/:fileName` | Check if file exists |
| DELETE | `/api/files/:fileName` | Delete file |

## 📚 Documentation

- **QUICKSTART.md** - Quick setup guide
- **WASABI_SETUP.md** - Comprehensive documentation
- **WASABI_IMPLEMENTATION.md** - Implementation details

## 🧪 Test with cURL

```bash
# Upload a file
curl -X POST http://localhost:3001/api/upload \
  -F "file=@test.pdf"

# List files
curl http://localhost:3001/api/files

# Get download URL
curl http://localhost:3001/api/download/test.pdf

# Delete file
curl -X DELETE http://localhost:3001/api/files/test.pdf
```

## 🔐 Security

- Never commit `.env` file
- Use environment variables for credentials
- Add authentication middleware for production
- Configure CORS for your domain only

## 📦 Dependencies

- `@aws-sdk/client-s3` - S3 client (Wasabi compatible)
- `@aws-sdk/lib-storage` - Multipart upload support
- `@aws-sdk/s3-request-presigner` - Presigned URLs
- `express` - Web framework
- `multer` - File upload handling
- `cors` - CORS middleware
- `dotenv` - Environment variables

## 🔧 Integration

### From React Frontend

Update `WasabiFileManager.tsx`:

```tsx
const API_BASE_URL = 'http://localhost:3001/api';
```

### From Node.js

```javascript
import { uploadFile, listFiles } from './server/index.js';

const result = await uploadFile('./file.pdf', 'document.pdf');
```

## 🆘 Troubleshooting

See **QUICKSTART.md** for common issues and solutions.

## 📖 Links

- [Wasabi Console](https://console.wasabisys.com)
- [Wasabi Documentation](https://docs.wasabi.com)
- [AWS SDK v3 Docs](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
