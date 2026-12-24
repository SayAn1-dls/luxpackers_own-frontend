import photos from "@/content/photos.json";

type Id = keyof typeof photos;
const WIDTHS = [640, 1280, 1920];

/** Ready-made sizes straight from the CDN: nothing is resized while a visitor waits. */
export function Photo({ id, sizes, eager = false, alt }: { id: string; sizes: string; eager?: boolean; alt?: string }) {
  const photo = photos[id as Id];
  if (!photo) throw new Error(`Unknown photo "${id}"`);
  return (
    <img
      src={`/photos/${id}-1280.webp`}
      srcSet={WIDTHS.map((w) => `/photos/${id}-${w}.webp ${w}w`).join(", ")}
      sizes={sizes} width={photo.width} height={photo.height} alt={alt ?? photo.alt}
      loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="sync"
    />
  );
}
