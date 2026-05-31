import * as ImageManipulator from 'expo-image-manipulator';

// Resize + compress before upload so we never push a multi-MB original to Storage.
export async function compressImage(uri: string, maxWidth = 1080): Promise<string> {
  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: maxWidth } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
    );
    return result.uri;
  } catch {
    // If manipulation fails for any reason, fall back to the original URI.
    return uri;
  }
}
