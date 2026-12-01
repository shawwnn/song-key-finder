import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const outputDirectory = new URL("../public/icons/", import.meta.url);
mkdirSync(outputDirectory, { recursive: true });

const outputs = [
  { name: "icon-192.png", size: 192, safe: false },
  { name: "icon-512.png", size: 512, safe: false },
  { name: "icon-maskable-512.png", size: 512, safe: true },
];

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  return Buffer.concat([length, typeBuffer, data, checksum]);
}

function blend(background, foreground, alpha) {
  return Math.round(background * (1 - alpha) + foreground * alpha);
}

function renderIcon(size, safe) {
  const pixels = Buffer.alloc(size * size * 4);
  const center = size / 2;
  const scale = size / 32;
  const outerRadius = safe ? 10.5 * scale : 13 * scale;
  const ringWidth = 2 * scale;
  const dotRadius = (safe ? 2.8 : 3.5) * scale;
  const background = [11, 13, 18];
  const foreground = [244, 245, 247];
  const primary = [143, 164, 255];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x + 0.5 - center;
      const dy = y + 0.5 - center;
      const distance = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      let color = background;

      if (Math.abs(distance - outerRadius) <= ringWidth / 2) {
        color = foreground.map((channel, index) => blend(background[index], channel, 0.2));
      }

      const accentStart = -Math.PI / 2;
      const accentEnd = accentStart + Math.PI / 2;
      const normalizedAngle = angle < accentStart ? angle + Math.PI * 2 : angle;
      if (
        Math.abs(distance - outerRadius) <= ringWidth / 2 &&
        normalizedAngle >= accentStart &&
        normalizedAngle <= accentEnd
      ) {
        color = primary;
      }

      if (distance <= dotRadius) color = primary;

      const offset = (y * size + x) * 4;
      pixels[offset] = color[0];
      pixels[offset + 1] = color[1];
      pixels[offset + 2] = color[2];
      pixels[offset + 3] = 255;
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  const rows = [];
  for (let y = 0; y < size; y += 1) {
    rows.push(Buffer.from([0]), pixels.subarray(y * size * 4, (y + 1) * size * 4));
  }

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

for (const output of outputs) {
  writeFileSync(new URL(output.name, outputDirectory), renderIcon(output.size, output.safe));
}

writeFileSync(new URL("../apple-touch-icon.png", outputDirectory), renderIcon(180, false));
