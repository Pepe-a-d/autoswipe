// Genera los iconos PNG de la app (sin dependencias). Uso: npm run icons
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};

const INK = [28, 27, 25];
const AMBER = [226, 162, 59];


function inHeart(x, y) {
  // corazón implícito, x,y en [-1.5, 1.5]
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y <= 0;
}

function png(size, rounded) {
  const SS = 3; // supersampling para bordes suaves
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const r = size * 0.22;
  for (let py = 0; py < size; py++) {
    raw[py * (size * 4 + 1)] = 0;
    for (let px = 0; px < size; px++) {
      let acc = [0, 0, 0, 0];
      for (let sy = 0; sy < SS; sy++)
        for (let sx = 0; sx < SS; sx++) {
          const x = px + (sx + 0.5) / SS;
          const y = py + (sy + 0.5) / SS;
          // fuera de la esquina redondeada → transparente
          const cx = Math.min(Math.max(x, r), size - r);
          const cy = Math.min(Math.max(y, r), size - r);
          const outside = rounded && (x - cx) ** 2 + (y - cy) ** 2 > r * r;
          if (outside) continue;
          const hx = ((x / size) - 0.5) * 3.4;
          const hy = -((y / size) - 0.53) * 3.4;
          const col = inHeart(hx, hy) ? AMBER : INK;
          acc[0] += col[0]; acc[1] += col[1]; acc[2] += col[2]; acc[3] += 255;
        }
      const n = SS * SS;
      const o = py * (size * 4 + 1) + 1 + px * 4;
      const alpha = acc[3] / n;
      const k = acc[3] ? 255 / acc[3] : 0;
      raw[o] = Math.round(acc[0] * k);
      raw[o + 1] = Math.round(acc[1] * k);
      raw[o + 2] = Math.round(acc[2] * k);
      raw[o + 3] = Math.round(alpha);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}


writeFileSync('public/icon-192.png', png(192, false));
writeFileSync('public/icon-512.png', png(512, false));
writeFileSync('public/apple-touch-icon.png', png(180, false));
console.log('Iconos creados en public/');
