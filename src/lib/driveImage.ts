export function getOptimizedDriveUrl(
  urlOrId: string | undefined | null,
  options: { width?: number; height?: number; crop?: boolean; full?: boolean } = {}
): string {
  if (!urlOrId) return "";

  // 1. Extract Google Drive file ID if passed as full URL
  const match =
    urlOrId.match(/id=([a-zA-Z0-9_-]+)/) ||
    urlOrId.match(/\/d\/([a-zA-Z0-9_-]+)/) ||
    urlOrId.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);

  const fileId = match ? match[1] : urlOrId;

  // If it's not a drive ID / pattern, return original URL (e.g. external or local path)
  if (!fileId || fileId.startsWith("http://") || (fileId.startsWith("https://") && !fileId.includes("google"))) {
    return urlOrId;
  }

  // 2. Full raw resolution for Lightbox
  if (options.full) {
    return `https://lh3.googleusercontent.com/d/${fileId}=s0`;
  }

  // 3. Optimized edge-cached resolution with WebP compression
  const w = options.width || 600;
  const h = options.height || 600;
  const cropFlag = options.crop ? "-c" : "";

  return `https://lh3.googleusercontent.com/d/${fileId}=w${w}-h${h}${cropFlag}`;
}