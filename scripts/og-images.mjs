// Writes public/images/og/<slug>.jpg, the 1200x630 share card of each case study, from its lead picture
// (the plate where there is one, else the main screenshot), cropped from the top so headers stay whole.
// LinkedIn does not take WebP, so the cards are JPEG. Run after a lead picture changes: node scripts/og-images.mjs
import { mkdirSync, readdirSync, existsSync } from 'node:fs';
import sharp from 'sharp';

const dir = 'public/images/work';
mkdirSync('public/images/og', { recursive: true });
for (const file of readdirSync(dir).filter((f) => /^[a-z0-9]+\.webp$/.test(f))) {
  const slug = file.replace('.webp', '');
  const lead = existsSync(`${dir}/${slug}-plate.webp`) ? `${dir}/${slug}-plate.webp` : `${dir}/${file}`;
  await sharp(lead).resize(1200, 630, { fit: 'cover', position: 'top' }).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/images/og/${slug}.jpg`);
  console.log(`${lead} -> public/images/og/${slug}.jpg`);
}
