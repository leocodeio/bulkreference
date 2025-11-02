# Quick Start Guide - Frontend Development

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Wasabi S3 credentials

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   
   Create a `.env` file in the root directory:
   ```env
   WASABI_ACCESS_KEY=your_access_key_here
   WASABI_SECRET_KEY=your_secret_key_here
   WASABI_BUCKET=your_bucket_name
   WASABI_ENDPOINT=https://s3.ap-south-1.wasabisys.com
   WASABI_REGION=ap-south-1
   WASABI_FOLDER=uploads/
   ```

## Running the Application

### For Development (with video upload functionality)

You need to run **both** servers:

**Terminal 1 - Frontend (Vite dev server):**
```bash
npm run dev
```
Frontend will be available at: `http://localhost:5173`

**Terminal 2 - API Server (for video uploads):**
```bash
npm run dev:api
```
API server will run on: `http://localhost:3001`

### Alternative: Run Both Together

```bash
npm run dev:full
```

This runs both servers in the background.

## Testing Video Upload

1. Navigate to `/app/:hash` (use a valid hash from your backend)
2. Complete OTP validation
3. Start shoot → End shoot
4. In the **Deliverables** step:
   - Drag and drop video files (or click to browse)
   - Supports: MP4, MOV, AVI, WebM
   - Max size: 2GB per file
   - Max files: 10 videos
   - Watch real-time upload progress
5. Submit form (requires at least 1 uploaded video)

## Production Build

```bash
npm run build
```

Deploys to Vercel automatically. The `/api/upload` endpoint is handled by Vercel serverless functions.

## Troubleshooting

### API Server Not Responding
- Check if `server.mjs` is running on port 3001
- Verify `.env` file has correct Wasabi credentials
- Check console for CORS errors

### Videos Not Uploading
- Verify Wasabi credentials are correct
- Check browser console for errors
- Ensure file size is under 2GB
- Verify file type is supported

### Port Already in Use
Change the port in `server.mjs`:
```javascript
const PORT = process.env.PORT || 3002; // Change to different port
```

## Project Structure

```
├── api/
│   └── upload.js              # Vercel serverless function for uploads
├── src/
│   ├── components/
│   │   ├── VideoUploadDropzone.tsx  # Video upload component
│   │   └── ShootDetailsForm.tsx     # Main form with 3 steps
│   └── server/
│       └── api.ts             # API utilities
├── server.mjs                 # Local dev API server
└── vite.config.ts            # Vite config with API proxy
```

## Available Scripts

- `npm run dev` - Start Vite dev server (frontend only)
- `npm run dev:api` - Start API server for uploads
- `npm run dev:full` - Start both servers
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Support

For issues or questions, check:
- `development.md` - Feature checklist and requirements
- `server/WASABI_SETUP.md` - Wasabi S3 configuration guide
- `server/QUICKSTART.md` - Backend quickstart guide
