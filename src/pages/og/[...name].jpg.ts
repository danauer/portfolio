// The 1200×630 images that link previews show: one per project and experiment cover, plus the portrait.
// JPEG, because not every service reads WebP.
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { getExperiments, getProjects, getSettings } from '../../lib/content';

const WIDTH = 1200;
const HEIGHT = 630;
const BACKGROUND = '#0a0a0b'; // --bg, dark

export async function getStaticPaths() {
  const covers = [
    ...(await getProjects()).map((p) => ({ name: `project/${p.id}`, image: p.data.cover })),
    ...(await getExperiments()).map((e) => ({ name: `experiment/${e.id}`, image: e.data.cover })),
  ].flatMap(({ name, image }) => {
    if (!image) return [];
    // Covers close to the card's shape are cropped to fill it. The rest are shown whole on the dark background,
    // so that a painting or a square logo doesn't lose its edges.
    const ratio = image.width / image.height;
    return [{ name, image, fill: ratio >= 1.65 && ratio <= 2.1 }];
  });
  const portrait = (await getSettings())?.portrait;
  if (portrait) covers.push({ name: 'portrait', image: portrait, fill: true });
  return covers.map(({ name, image, fill }) => ({ params: { name }, props: { image, fill } }));
}

export const GET: APIRoute = async ({ props }) => {
  // `fsPath` is the source file behind an imported image. Astro provides it but leaves it out of the type.
  const { fsPath } = props.image as ImageMetadata & { fsPath: string };
  const data = await sharp(fsPath)
    .rotate()
    .resize(WIDTH, HEIGHT, { fit: props.fill ? 'cover' : 'contain', background: BACKGROUND })
    .flatten({ background: BACKGROUND })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/jpeg' } });
};
