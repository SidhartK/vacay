import fs from "fs";
import path from "path";

let cachedImages: string[] | null = null;

function getImageList(): string[] {
  if (cachedImages) return cachedImages;

  const dir = path.join(process.cwd(), "public", "vacation-images");
  try {
    cachedImages = fs
      .readdirSync(dir)
      .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))
      .map((f) => `/vacation-images/${f}`);
  } catch {
    cachedImages = [];
  }
  return cachedImages;
}

export function getRandomImage(): string {
  const images = getImageList();
  if (images.length === 0) {
    return "/vacation-images/placeholder.jpg";
  }
  return images[Math.floor(Math.random() * images.length)];
}
