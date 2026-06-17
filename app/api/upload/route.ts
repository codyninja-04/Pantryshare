import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { createClient, createServiceClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

const BUCKET = 'listing-photos';
const MAX_BYTES = 10 * 1024 * 1024; // 10MB

// POST /api/upload -> stores a listing photo and returns its public URL.
//
// Every image is re-encoded with sharp before it touches storage. Re-encoding
// drops all EXIF metadata, including the GPS coordinates phones quietly embed,
// which could otherwise reveal a poster's home even with a fuzzy map pin. This
// happens on every upload, no exceptions.
export async function POST(req: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Log in to upload a photo' }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }
  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ error: 'That is not an image' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Image is too large (max 10MB)' }, { status: 400 });
  }

  const input = Buffer.from(await file.arrayBuffer());

  let processed: Buffer;
  try {
    processed = await sharp(input)
      .rotate() // respect orientation before we discard the metadata
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82 }) // re-encode strips EXIF, GPS and all
      .toBuffer();
  } catch {
    return NextResponse.json({ error: 'Could not process that image' }, { status: 400 });
  }

  const path = `${user.id}/${crypto.randomUUID()}.jpg`;
  const service = createServiceClient();

  const { error: uploadError } = await service.storage
    .from(BUCKET)
    .upload(path, processed, { contentType: 'image/jpeg', upsert: false });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const {
    data: { publicUrl },
  } = service.storage.from(BUCKET).getPublicUrl(path);

  return NextResponse.json({ url: publicUrl });
}
