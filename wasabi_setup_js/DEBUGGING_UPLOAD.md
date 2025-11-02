# Video Upload Debugging Guide

## Issue Description
Videos are uploading successfully to Wasabi, but the frontend validation shows "no video uploaded" error.

## Changes Made

### 1. Added useEffect Hook
Added a `useEffect` in `VideoUploadDropzone.tsx` that automatically calls `onUploadComplete` whenever files change and there are completed uploads.

### 2. Enhanced Console Logging
Added comprehensive console logging throughout the upload flow:

**In VideoUploadDropzone.tsx:**
- Logs when files state updates
- Logs completed file count and keys
- Logs when `onUploadComplete` is called
- Logs XHR load events and status codes
- Logs when status changes to 'completed'

**In ShootDetailsForm.tsx:**
- Logs when uploaded keys are received
- Logs current `uploadedVideoKeys` state on every render

### 3. Fixed State Update Logic
- Changed `handleUploadAll` to count successes/errors properly
- Added proper error handling and user feedback
- useEffect now automatically syncs completed uploads with parent

## Testing Steps

### Step 1: Start Development Servers

Terminal 1:
```bash
npm run dev
```

Terminal 2:
```bash
npm run dev:api
```

### Step 2: Open Browser Console

1. Open your app in Chrome/Firefox
2. Open Developer Tools (F12)
3. Go to Console tab
4. Filter for "[VideoUploadDropzone]" and "[ShootDetailsForm]"

### Step 3: Upload a Video

1. Navigate to `/app/:hash` (valid hash)
2. Complete OTP validation
3. Start shoot → End shoot
4. In Deliverables step, upload a video file
5. Click "Upload All"

### Step 4: Check Console Logs

You should see logs in this order:

```
[VideoUploadDropzone] Files state updated: {totalFiles: 1, completedFiles: 0, uploadedKeys: []}
[ShootDetailsForm] uploadedVideoKeys state: []

[Upload] XHR load event for video.mp4, status: 200
[Upload] Setting status to completed for video.mp4, key: uploads/abc123/1234567890-video.mp4
[Upload] Updated files state: [{...status: 'completed', key: '...'}]

[VideoUploadDropzone] Files state updated: {totalFiles: 1, completedFiles: 1, uploadedKeys: ['uploads/abc123/...']}
[VideoUploadDropzone] Calling onUploadComplete with keys: ['uploads/abc123/...']

[ShootDetailsForm] Received uploaded keys: ['uploads/abc123/...']
[ShootDetailsForm] uploadedVideoKeys state: ['uploads/abc123/...']
```

### Step 5: Verify UI

After successful upload, you should see:
1. ✅ Green checkmark on the video item
2. ✅ Green success banner: "All files uploaded successfully! You can now submit."
3. ✅ Submit button becomes enabled (no longer disabled)
4. ✅ No "Please upload at least one video" error when clicking Submit

## Common Issues & Solutions

### Issue 1: No Console Logs at All
- **Cause**: Dev servers not running
- **Solution**: Ensure both `npm run dev` and `npm run dev:api` are running

### Issue 2: "Failed to get upload URL" Error
- **Cause**: Missing or invalid Wasabi credentials
- **Solution**: Check `.env` file has correct credentials

### Issue 3: XHR Status Not 200
- **Cause**: Wasabi upload failed (network, credentials, or bucket permissions)
- **Solution**: 
  - Check Wasabi bucket permissions
  - Verify presigned URL is valid
  - Check network tab for failed requests

### Issue 4: Status Updates to 'completed' but useEffect Doesn't Fire
- **Cause**: React state update batching or callback reference issue
- **Solution**: The `useEffect` has `[files, onUploadComplete]` dependencies. Check if `onUploadComplete` is being recreated on every render (should be stable or memoized).

### Issue 5: Upload Success Toast Shows but State Not Updated
- **Cause**: Race condition between state updates
- **Solution**: The useEffect should handle this. Check console logs for the actual state values.

## Expected Behavior

1. **Before Upload**: Submit button disabled, uploadedVideoKeys = []
2. **During Upload**: Progress bar shows, uploading status
3. **After Upload**: 
   - Status = 'completed'
   - Green checkmark icon
   - Success banner visible
   - Submit button enabled
   - uploadedVideoKeys contains S3 keys

## Next Steps If Still Not Working

If the issue persists after checking console logs:

1. **Check if the key is being set correctly:**
   ```javascript
   // In uploadFile function, verify the 'key' variable has a value
   console.log('Key from API response:', key);
   ```

2. **Check the actual state value:**
   ```javascript
   // In ShootDetailsForm, add this before the submit check:
   console.log('Checking uploadedVideoKeys:', uploadedVideoKeys, 'Length:', uploadedVideoKeys.length);
   ```

3. **Verify the callback is stable:**
   Use `useCallback` in ShootDetailsForm:
   ```javascript
   const handleUploadComplete = useCallback((keys: string[]) => {
     console.log('[ShootDetailsForm] Received uploaded keys:', keys);
     setUploadedVideoKeys(keys);
   }, []);
   ```

4. **Check React DevTools:**
   - Open React DevTools
   - Find `ShootDetailsForm` component
   - Check `uploadedVideoKeys` state value in real-time

## Files Modified

- `src/components/VideoUploadDropzone.tsx` - Added useEffect, logging, fixed state updates
- `src/components/ShootDetailsForm.tsx` - Added console logging for debugging

## Remove Logging After Testing

Once the issue is resolved, remove console.log statements for cleaner production code:
```bash
# Search for console.log statements to remove
grep -n "console.log" src/components/VideoUploadDropzone.tsx
grep -n "console.log" src/components/ShootDetailsForm.tsx
```
