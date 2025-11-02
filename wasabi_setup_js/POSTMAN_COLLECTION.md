# Postman Collection - Wasabi Storage API

Complete collection of API requests ready to copy-paste into Postman.

## 🎯 Base URL
```
http://localhost:3001
```

---

## 1️⃣ Health Check

**Method:** `GET`  
**URL:** `http://localhost:3001/api/health`

### cURL
```bash
curl --location 'http://localhost:3001/api/health'
```

### Expected Response
```json
{
  "status": "ok",
  "service": "Wasabi Storage API"
}
```

---

## 2️⃣ List All Files

**Method:** `GET`  
**URL:** `http://localhost:3001/api/files`

### cURL (All Files)
```bash
curl --location 'http://localhost:3001/api/files'
```

### cURL (With Prefix Filter)
```bash
curl --location 'http://localhost:3001/api/files?prefix=rog/'
```

### Expected Response
```json
{
  "success": true,
  "count": 2,
  "files": [
    {
      "key": "uploads/test.txt",
      "lastModified": "2024-01-15T10:30:00.000Z",
      "size": 1024,
      "etag": "\"d41d8cd98f00b204e9800998ecf8427e\""
    }
  ]
}
```

---

## 3️⃣ Upload File (Raw Binary) - RECOMMENDED FOR TESTING

**Method:** `POST`  
**URL:** `http://localhost:3001/api/upload?fileName=test.txt`

### cURL (Text Content)
```bash
curl --location 'http://localhost:3001/api/upload?fileName=test.txt' \
--header 'Content-Type: text/plain' \
--data 'Hello World! This is a test file.'
```

### cURL (Binary File)
```bash
curl --location 'http://localhost:3001/api/upload?fileName=myimage.jpg' \
--header 'Content-Type: image/jpeg' \
--data-binary '@/path/to/your/image.jpg'
```

### cURL (PDF File)
```bash
curl --location 'http://localhost:3001/api/upload?fileName=document.pdf' \
--header 'Content-Type: application/pdf' \
--data-binary '@/path/to/your/document.pdf'
```

### Expected Response
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "file": {
    "name": "test.txt",
    "size": 32,
    "key": "uploads/test.txt",
    "etag": "\"5eb63bbbe01eeed093cb22bb8f5acdc3\"",
    "url": "https://s3.ap-south-1.wasabisys.com/your-bucket/uploads/test.txt"
  }
}
```

### 📝 Postman Setup for Binary Upload
1. **Method:** POST
2. **URL:** `http://localhost:3001/api/upload?fileName=test.txt`
3. **Body Tab:** Select "binary"
4. **Click "Select File"** and choose your file
5. **Headers:** Add `Content-Type: application/octet-stream` (or appropriate type)

---

## 4️⃣ Upload File (Multipart Form Data)

**Method:** `POST`  
**URL:** `http://localhost:3001/api/upload`

### cURL
```bash
curl --location 'http://localhost:3001/api/upload' \
--form 'file=@"/path/to/your/file.pdf"' \
--form 'author="John Doe"' \
--form 'description="Test document"'
```

### 📝 Postman Setup for Multipart Upload
1. **Method:** POST
2. **URL:** `http://localhost:3001/api/upload`
3. **Body Tab:** Select "form-data"
4. **Add fields:**
   - Key: `file` | Type: File | Value: [Select File]
   - Key: `author` | Type: Text | Value: `John Doe` (optional)
   - Key: `description` | Type: Text | Value: `Test document` (optional)

### Expected Response
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "file": {
    "name": "file.pdf",
    "size": 102400,
    "key": "uploads/file.pdf",
    "etag": "\"abc123...\"",
    "location": "https://s3.ap-south-1.wasabisys.com/bucket/uploads/file.pdf"
  }
}
```

---

## 5️⃣ Get Presigned Upload URL

**Method:** `GET`  
**URL:** `http://localhost:3001/api/upload-url?fileName=example.jpg&expiresIn=300`

### cURL
```bash
curl --location 'http://localhost:3001/api/upload-url?fileName=example.jpg&expiresIn=300'
```

### Parameters
- `fileName` (required): Name of the file
- `expiresIn` (optional): Expiration time in seconds (default: 300)

### Expected Response
```json
{
  "success": true,
  "uploadUrl": "https://s3.ap-south-1.wasabisys.com/bucket/uploads/example.jpg?X-Amz-Algorithm=...",
  "fileName": "example.jpg",
  "expiresIn": 300
}
```

---

## 6️⃣ Get Presigned Download URL

**Method:** `GET`  
**URL:** `http://localhost:3001/api/download/test.txt?expiresIn=3600`

### cURL
```bash
curl --location 'http://localhost:3001/api/download/test.txt?expiresIn=3600'
```

### Expected Response
```json
{
  "success": true,
  "downloadUrl": "https://s3.ap-south-1.wasabisys.com/bucket/uploads/test.txt?X-Amz-Algorithm=...",
  "fileName": "test.txt",
  "expiresIn": 3600
}
```

---

## 7️⃣ Direct Download (Proxy)

**Method:** `GET`  
**URL:** `http://localhost:3001/api/direct-download/test.txt`

### cURL
```bash
curl --location 'http://localhost:3001/api/direct-download/test.txt' \
--output 'downloaded-test.txt'
```

### Response
Binary file content (direct download)

---

## 8️⃣ Check If File Exists

**Method:** `GET`  
**URL:** `http://localhost:3001/api/exists/test.txt`

### cURL
```bash
curl --location 'http://localhost:3001/api/exists/test.txt'
```

### Expected Response
```json
{
  "success": true,
  "fileName": "test.txt",
  "exists": true
}
```

---

## 9️⃣ Delete File

**Method:** `DELETE`  
**URL:** `http://localhost:3001/api/files/test.txt`

### cURL
```bash
curl --location --request DELETE 'http://localhost:3001/api/files/test.txt'
```

### Expected Response
```json
{
  "success": true,
  "message": "File deleted successfully",
  "fileName": "test.txt"
}
```

---

## 🧪 Complete Test Workflow

### Workflow 1: Upload and Download
```bash
# Step 1: Upload a file
curl --location 'http://localhost:3001/api/upload?fileName=hello.txt' \
--header 'Content-Type: text/plain' \
--data 'Hello World!'

# Step 2: Check if file exists
curl --location 'http://localhost:3001/api/exists/hello.txt'

# Step 3: Get download URL
curl --location 'http://localhost:3001/api/download/hello.txt'

# Step 4: Direct download
curl --location 'http://localhost:3001/api/direct-download/hello.txt' \
--output 'downloaded.txt'

# Step 5: Delete file
curl --location --request DELETE 'http://localhost:3001/api/files/hello.txt'
```

### Workflow 2: Presigned URL Upload
```bash
# Step 1: Get presigned upload URL
curl --location 'http://localhost:3001/api/upload-url?fileName=presigned-test.txt'

# Step 2: Upload using presigned URL (copy URL from step 1)
curl --location --request PUT '[PASTE_PRESIGNED_URL_HERE]' \
--header 'Content-Type: text/plain' \
--data 'Content uploaded via presigned URL'

# Step 3: Verify upload
curl --location 'http://localhost:3001/api/exists/presigned-test.txt'
```

---

## 📋 Import to Postman

### Method 1: Import JSON Collection

Save this as `wasabi-api.postman_collection.json`:

```json
{
  "info": {
    "name": "Wasabi Storage API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:3001/api/health",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "health"]
        }
      }
    },
    {
      "name": "List Files",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:3001/api/files",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "files"]
        }
      }
    },
    {
      "name": "Upload File (Binary)",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "text/plain"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "Hello World! This is test content."
        },
        "url": {
          "raw": "http://localhost:3001/api/upload?fileName=test.txt",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "upload"],
          "query": [
            {
              "key": "fileName",
              "value": "test.txt"
            }
          ]
        }
      }
    },
    {
      "name": "Upload File (Multipart)",
      "request": {
        "method": "POST",
        "header": [],
        "body": {
          "mode": "formdata",
          "formdata": [
            {
              "key": "file",
              "type": "file",
              "src": []
            },
            {
              "key": "author",
              "value": "John Doe",
              "type": "text"
            },
            {
              "key": "description",
              "value": "Test document",
              "type": "text"
            }
          ]
        },
        "url": {
          "raw": "http://localhost:3001/api/upload",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "upload"]
        }
      }
    },
    {
      "name": "Get Upload URL",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:3001/api/upload-url?fileName=example.jpg&expiresIn=300",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "upload-url"],
          "query": [
            {
              "key": "fileName",
              "value": "example.jpg"
            },
            {
              "key": "expiresIn",
              "value": "300"
            }
          ]
        }
      }
    },
    {
      "name": "Get Download URL",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:3001/api/download/test.txt?expiresIn=3600",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "download", "test.txt"],
          "query": [
            {
              "key": "expiresIn",
              "value": "3600"
            }
          ]
        }
      }
    },
    {
      "name": "Direct Download",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:3001/api/direct-download/test.txt",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "direct-download", "test.txt"]
        }
      }
    },
    {
      "name": "Check File Exists",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "http://localhost:3001/api/exists/test.txt",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "exists", "test.txt"]
        }
      }
    },
    {
      "name": "Delete File",
      "request": {
        "method": "DELETE",
        "header": [],
        "url": {
          "raw": "http://localhost:3001/api/files/test.txt",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "files", "test.txt"]
        }
      }
    }
  ]
}
```

### Method 2: Use cURL Import in Postman
1. Open Postman
2. Click "Import" button
3. Select "Raw text" tab
4. Paste any cURL command from above
5. Click "Import"

---

## 🎯 Quick Test Commands

### Test Upload (Easiest)
```bash
curl --location 'http://localhost:3001/api/upload?fileName=quicktest.txt' \
--header 'Content-Type: text/plain' \
--data 'Quick test content'
```

### Test Upload with Image
```bash
# Replace with actual image path
curl --location 'http://localhost:3001/api/upload?fileName=photo.jpg' \
--header 'Content-Type: image/jpeg' \
--data-binary '@/path/to/photo.jpg'
```

### Test Full Lifecycle
```bash
# Upload
curl --location 'http://localhost:3001/api/upload?fileName=lifecycle.txt' \
--data 'Test lifecycle'

# Verify
curl --location 'http://localhost:3001/api/exists/lifecycle.txt'

# Download
curl --location 'http://localhost:3001/api/direct-download/lifecycle.txt'

# Delete
curl --location --request DELETE 'http://localhost:3001/api/files/lifecycle.txt'
```

---

## ⚡ Pro Tips for Postman

1. **Create Environment Variables:**
   - `base_url`: `http://localhost:3001`
   - `test_file`: `test.txt`
   - Usage: `{{base_url}}/api/health`

2. **Test Scripts:**
   Add to Tests tab:
   ```javascript
   pm.test("Status is 200", function () {
       pm.response.to.have.status(200);
   });
   
   pm.test("Success is true", function () {
       var jsonData = pm.response.json();
       pm.expect(jsonData.success).to.eql(true);
   });
   ```

3. **Save Response to Variable:**
   ```javascript
   var jsonData = pm.response.json();
   pm.environment.set("upload_url", jsonData.uploadUrl);
   ```

---

## 🐛 Troubleshooting

### Error: "No file provided"
- Make sure you're using `--data` or `--data-binary` for raw uploads
- For multipart: use `--form` or `-F`

### Error: "ECONNREFUSED"
- Server is not running
- Start with: `cd server && npm start`

### Error: "File not found"
- Check file path in `--data-binary '@/path/to/file'`
- Use absolute path or correct relative path

### Error: 413 (Payload Too Large)
- File exceeds 100MB limit
- Reduce file size or increase limit in `server.js`

---

## 📞 Support

- Check `server/README.md` for general info
- Check `server/QUICKSTART.md` for setup issues
- Check `server/WASABI_SETUP.md` for Wasabi configuration

---

**Created:** 2024
**Server Version:** 1.0.0
**Postman Version:** Any (v10+)
