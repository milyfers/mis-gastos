// Draws every app icon from simple shapes. Run: node scripts/generate-icons.js
const sharp = require('sharp');
const path = require('path');

const root = path.join(__dirname, '..');
const images = path.join(root, 'assets/images');
const publicImages = path.join(root, 'public/images');

const PLUM = '#25103B';
const COLORS = ['#FF6B4A', '#19B394', '#FFB320'];

/** Three rising bars on a baseline. `scale` shrinks the drawing around the center. */
function bars({ scale = 1, color = null }) {
  const widths = 150;
  const gap = 50;
  const heights = [220, 340, 470];
  const total = widths * 3 + gap * 2;
  const startX = (1024 - total) / 2;
  const baseY = 760;
  const shapes = heights
    .map((h, i) => {
      const fill = color ?? COLORS[i];
      return `<rect x="${startX + i * (widths + gap)}" y="${baseY - h}" width="${widths}" height="${h}" rx="28" fill="${fill}"/>`;
    })
    .join('');
  const baseline = `<rect x="${startX - 40}" y="${baseY + 22}" width="${total + 80}" height="26" rx="13" fill="${color ?? '#F5F1FF'}"/>`;
  return `<g transform="translate(512 512) scale(${scale}) translate(-512 -512)">${shapes}${baseline}</g>`;
}

const svg = (inner, background) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${
      background ? `<rect width="1024" height="1024" fill="${background}"/>` : ''
    }${inner}</svg>`,
  );

async function save(buffer, size, file) {
  await sharp(buffer).resize(size, size).png().toFile(file);
}

// Simple line icons for the tab bar (black on transparent, used as templates).
const tabIcons = {
  home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  add: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v9M7.5 12h9"/>',
  account: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
};

async function main() {
  const full = svg(bars({ scale: 1 }), PLUM);
  await save(full, 1024, path.join(images, 'icon.png'));
  await save(full, 64, path.join(images, 'favicon.png'));
  await save(full, 192, path.join(publicImages, 'icon-192-new.png'));
  await save(full, 512, path.join(publicImages, 'icon-512-new.png'));

  await save(svg(bars({ scale: 0.95 })), 512, path.join(images, 'splash-icon.png'));
  await save(svg(bars({ scale: 0.6 })), 512, path.join(images, 'android-icon-foreground.png'));
  await save(svg(bars({ scale: 0.6, color: '#000000' })), 432, path.join(images, 'android-icon-monochrome.png'));
  await save(svg('', PLUM), 512, path.join(images, 'android-icon-background.png'));

  for (const [name, shape] of Object.entries(tabIcons)) {
    const icon = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`,
    );
    for (const [suffix, size] of [['', 24], ['@2x', 48], ['@3x', 72]]) {
      await sharp(icon, { density: 72 * (size / 24) })
        .resize(size, size)
        .png()
        .toFile(path.join(images, 'tabIcons', `${name}${suffix}.png`));
    }
  }
  console.log('Icons created.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
