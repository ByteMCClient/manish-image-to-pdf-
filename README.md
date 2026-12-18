# Manish Image To PDF

Free online image-to-PDF converter. Convert Images to PDF – Simple, Fast & Free.
All processing happens in your browser. Images are never uploaded, stored, or sent anywhere. No login, no paid APIs, no environment variables.

## Features
- JPG, JPEG, PNG, WEBP upload: single or multiple, drag-and-drop, browse, add more later
- Page thumbnails with page numbers, drag-to-reorder (dnd-kit), delete, clear all, full preview
- A4 or Fit-to-image pages, portrait or landscape, adjustable margin, no stretching
- Single multi-page PDF in your chosen order, EXIF rotation respected, real progress indicator
- Download, Open PDF, and Share/Save (where supported) for iOS Safari and Android

## Stack
Next.js 14 (App Router), TypeScript, Tailwind CSS, dnd-kit, pdf-lib, Lucide icons.

## Local development
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start
```
Requires Node.js 18.17 or newer.

## Deploy to GitHub and Vercel
1. Create a repository on GitHub, then:
   ```bash
   git init && git add . && git commit -m "Manish Image To PDF"
   git branch -M main
   git remote add origin https://github.com/<you>/manish-image-to-pdf.git
   git push -u origin main
   ```
2. Go to vercel.com, choose **Add New → Project**, and import the repository.
3. Keep the detected Next.js settings and click **Deploy**. No environment variables are needed.
4. In **Settings → Domains**, set the project name or domain to `manish-image-to-pdf.vercel.app` if available.

## Notes
- Images larger than 5000 px on the longest side are scaled down to keep mobile memory safe. PNGs stay lossless; JPG/WEBP are re-encoded as JPEG at 95% quality.
- Files over 40 MB, unsupported formats, and corrupted files are rejected with a clear message.
- Temporary image data is released on Clear all, delete, reset, and page close.
