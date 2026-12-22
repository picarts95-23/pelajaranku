/**
 * Shrink a user-picked photo in the browser before upload so avatars stay tiny
 * (~15–40 KB). Center-crops to a square, resizes to `size` px and encodes as WebP
 * (falls back to JPEG on browsers that cannot encode WebP).
 */
export async function compressAvatar(file: File, size = 256): Promise<{ blob: Blob; ext: "webp" | "jpg" }> {
  if (!file.type.startsWith("image/")) throw new Error("File harus berupa gambar");
  const bmp = await createImageBitmap(file);
  try {
    const side = Math.min(bmp.width, bmp.height);
    const sx = (bmp.width - side) / 2;
    const sy = (bmp.height - side) / 2;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Browser tidak mendukung pemrosesan gambar");
    ctx.drawImage(bmp, sx, sy, side, side, 0, 0, size, size);
    const toBlob = (type: string, q: number) =>
      new Promise<Blob | null>((res) => canvas.toBlob(res, type, q));
    const webp = await toBlob("image/webp", 0.82);
    if (webp && webp.type === "image/webp") return { blob: webp, ext: "webp" };
    const jpg = await toBlob("image/jpeg", 0.85);
    if (!jpg) throw new Error("Gagal memproses gambar");
    return { blob: jpg, ext: "jpg" };
  } finally {
    bmp.close();
  }
}
