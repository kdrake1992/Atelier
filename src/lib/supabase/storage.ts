import { supabase } from './client';

// Cross-platform image upload: fetch the picker URI into an ArrayBuffer (works on
// web and native via Expo's fetch) and upload the bytes to a Storage bucket.
export async function uploadImage(
  bucket: string,
  path: string,
  uri: string,
  contentType = 'image/jpeg',
): Promise<string> {
  const arraybuffer = await fetch(uri).then((r) => r.arrayBuffer());
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, arraybuffer, { contentType, upsert: true });
  if (error) throw error;
  return path;
}

export function publicUrl(bucket: string, path?: string | null): string | null {
  if (!path) return null;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
