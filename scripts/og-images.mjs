// Writes public/images/og/<slug>.jpg, the 1200x630 share card of each case study, from its lead picture
// (the plate where there is one, else the main screenshot), cropped from the top so headers stay whole.
// LinkedIn does not take WebP, so the cards are JPEG. Run after a lead picture changes: node scripts/og-images.mjs
import { mkdirSync, readdirSync, existsSync } from 'node:fs';
import sharp from 'sharp';

const dir = 'public/images/work';
mkdirSync('public/images/og', { recursive: true });
for (const file of readdirSync(dir).filter((f) => /^(project-\d+|[a-z0-9]+)\.webp$/.test(f))) {
  const slug = file.replace('.webp', '');
  const lead = existsSync(`${dir}/${slug}-plate.webp`) ? `${dir}/${slug}-plate.webp` : `${dir}/${file}`;
  const img = sharp(lead);
  // Project 5's sign-in panel sits low on its plate: cut below the header so the panel fits down to its button.
  if (slug === 'project-5') img.extract({ left: 0, top: 104, width: 1920, height: 1008 });
  // Project 1's profile panel fills the plate's bottom right: cut from the top of the page body so the whole panel fits.
  if (slug === 'project-1') img.extract({ left: 44, top: 215, width: 1876, height: 985 });
  // Project 4's plans panel sits at the plate's bottom right: cut from under the visitor's question so both plan cards fit.
  if (slug === 'project-4') img.extract({ left: 148, top: 270, width: 1772, height: 930 });
  await img.resize(1200, 630, { fit: 'cover', position: 'top' }).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/images/og/${slug}.jpg`);
  console.log(`${lead} -> public/images/og/${slug}.jpg`);
}
