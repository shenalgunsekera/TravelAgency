import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const cloudName  = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey     = process.env.CLOUDINARY_API_KEY;
  const apiSecret  = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ error: 'Cloudinary not configured' }, { status: 500 });
  }

  // Parse the incoming multipart form
  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

  // Build signed upload params
  const timestamp = Math.round(Date.now() / 1000).toString();
  const folder    = 'serendib-travel';

  const crypto = await import('crypto');
  const sigString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha256').update(sigString).digest('hex');

  // Forward the file to Cloudinary
  const upload = new FormData();
  upload.append('file',      file);
  upload.append('api_key',   apiKey);
  upload.append('timestamp', timestamp);
  upload.append('signature', signature);
  upload.append('folder',    folder);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: upload,
  });

  const data = await res.json();

  if (!res.ok) {
    console.error('Cloudinary error:', data);
    return NextResponse.json({ error: data?.error?.message ?? 'Upload failed' }, { status: 400 });
  }

  return NextResponse.json({ url: data.secure_url });
}
