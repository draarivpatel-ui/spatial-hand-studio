// Renders the social preview card (docs/og-preview.png, 1200 x 630) with headless Chrome.
// Node stdlib only. Usage: node scripts/og-preview.mjs
// Env: CHROME_PATH points at a Chrome or Chromium binary when it is not in the default location.
// On macOS, keep the render off the foreground:
//   taskpolicy -c background nice -n 15 node scripts/og-preview.mjs
//
// The card markup below is served on 127.0.0.1, captured at 2x device scale and box filtered
// down to 1200 x 630, so the PNG depends only on this file, the installed fonts and the Chrome
// build. A throwaway Chrome profile in one temp folder is removed on exit, together with the
// local server, whether the run succeeds or fails.

import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { inflateSync, deflateSync } from 'node:zlib';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUTPUT = join(ROOT, 'docs', 'og-preview.png');
const WIDTH = 1200;
const HEIGHT = 630;
const SCALE = 2;

const CARD = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>preview card</title>
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body { background: #090D16; color: #E2E8F0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  .art { position: absolute; inset: 0; width: 1200px; height: 630px; }
  .card { position: relative; box-sizing: border-box; width: 1200px; height: 630px; padding: 52px 72px 56px; display: flex; flex-direction: column; }
  .brand { display: flex; align-items: center; gap: 18px; }
  .brand svg { display: block; width: 60px; height: 60px; }
  .brand span { font-size: 30px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap; }
  .brand i { font-style: normal; font-weight: 500; }
  .url { position: absolute; top: 66px; right: 72px; font: 500 21px ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; white-space: nowrap; }
  h1 { margin: 40px 0 0; max-width: 660px; font-size: 76px; line-height: 1.04; font-weight: 800; letter-spacing: -0.035em; }
  h1 em { font-style: normal; }
  .lede { margin: 24px 0 0; max-width: 640px; font-size: 29px; line-height: 1.4; color: #A9B8CB; }
  .chips { display: flex; flex-wrap: wrap; gap: 12px; margin-top: auto; max-width: 690px; }
  .chip { padding: 9px 18px; border: 1.5px solid #2A3B57; border-radius: 999px; background: #12182B; color: #C9D6E8; font-size: 20px; font-weight: 600; }
</style>
</head>
<body>
<svg class="art" viewBox="0 0 1200 630" aria-hidden="true">
  <rect x="800" y="120" width="328" height="326" rx="18" fill="#12182B" stroke="rgba(56,189,248,0.24)" stroke-width="2"/>
  <g stroke="#38BDF8" stroke-width="5" stroke-opacity="0.5" stroke-linecap="round">
    <path d="M976 416L902 390L874 372"/>
    <path d="M976 416L942 345L910 300"/>
    <path d="M976 416L972 330L976 290"/>
    <path d="M976 416L1012 345L1042 300"/>
    <path d="M976 416L1052 390L1090 342"/>
    <path d="M874 372L910 300"/>
    <path d="M910 300L976 290"/>
    <path d="M976 290L1042 300"/>
    <path d="M1042 300L1090 342"/>
  </g>
  <g stroke="#38BDF8" stroke-width="8" stroke-opacity="0.85" stroke-linecap="round" fill="none">
    <polyline points="874,372 844,322 828,272 824,228"/>
    <polyline points="910,300 902,250 898,204 898,166"/>
    <polyline points="976,290 976,238 976,190 976,150"/>
    <polyline points="1042,300 1050,252 1056,208 1060,170"/>
    <polyline points="1090,342 1100,302 1108,266 1112,234"/>
  </g>
  <g fill="#090D16" stroke="#38BDF8" stroke-width="3.5">
    <circle cx="874" cy="372" r="7.5"/>
    <circle cx="844" cy="322" r="7.5"/>
    <circle cx="828" cy="272" r="7.5"/>
    <circle cx="910" cy="300" r="7.5"/>
    <circle cx="902" cy="250" r="7.5"/>
    <circle cx="898" cy="204" r="7.5"/>
    <circle cx="976" cy="290" r="7.5"/>
    <circle cx="976" cy="238" r="7.5"/>
    <circle cx="976" cy="190" r="7.5"/>
    <circle cx="1042" cy="300" r="7.5"/>
    <circle cx="1050" cy="252" r="7.5"/>
    <circle cx="1056" cy="208" r="7.5"/>
    <circle cx="1090" cy="342" r="7.5"/>
    <circle cx="1100" cy="302" r="7.5"/>
    <circle cx="1108" cy="266" r="7.5"/>
    <circle cx="902" cy="390" r="6.5"/>
    <circle cx="942" cy="345" r="6.5"/>
    <circle cx="972" cy="330" r="6.5"/>
    <circle cx="1012" cy="345" r="6.5"/>
    <circle cx="1052" cy="390" r="6.5"/>
  </g>
  <circle cx="976" cy="416" r="10" fill="#090D16" stroke="#38BDF8" stroke-width="4"/>
  <g fill="#090D16" stroke="#A855F7" stroke-width="4">
    <circle cx="824" cy="228" r="9"/>
    <circle cx="898" cy="166" r="9"/>
    <circle cx="976" cy="150" r="9"/>
    <circle cx="1060" cy="170" r="9"/>
    <circle cx="1112" cy="234" r="9"/>
  </g>
  <path d="M824 228L898 166" stroke="#F59E0B" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round"/>
  <g fill="none" stroke="#F59E0B" stroke-width="3">
    <circle cx="824" cy="228" r="16"/>
    <circle cx="898" cy="166" r="16"/>
  </g>
  <text x="861" y="142" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace" font-size="16" font-weight="700" fill="#F59E0B">pinch</text>
  <rect x="800" y="462" width="328" height="98" rx="18" fill="#12182B" stroke="rgba(56,189,248,0.24)" stroke-width="2"/>
  <polyline points="822,522.2 828.6,516.6 835.2,523.9 841.8,517.8 848.4,524.6 855,514.8 861.6,520.6 868.2,522.7 874.8,514.5 881.4,519.2 888,522.3 894.7,514.3 901.3,518.1 907.9,510.1 914.5,517.1 921.1,510.9 927.7,516 934.3,504.7 940.9,508.4 947.5,499 954.1,502 960.7,502.6 967.3,493.8 973.9,496.6 980.5,486.3 987.1,492 993.7,487.8 1000.3,492.1 1006.9,483.4 1013.5,487.2 1020.1,481.1 1026.7,487.5 1033.3,482.5 1040,487.8 1046.6,478.8 1053.2,484.6 1059.8,486.8 1066.4,480.7 1073,485.7 1079.6,482 1086.2,487.5 1092.8,479.6 1099.4,483.7 1106,483.3" fill="none" stroke="#5b6f8f" stroke-width="2.5" stroke-linejoin="round"/>
  <polyline points="822,519.7 828.6,519.7 835.2,519.6 841.8,519.5 848.4,519.4 855,519.2 861.6,519 868.2,518.8 874.8,518.5 881.4,518.2 888,517.8 894.7,517.4 901.3,516.8 907.9,516.1 914.5,515.3 921.1,514.4 927.7,513.3 934.3,512.1 940.9,510.8 947.5,509.2 954.1,507.6 960.7,505.8 967.3,503.9 973.9,502 980.5,500.1 987.1,498.2 993.7,496.4 1000.3,494.7 1006.9,493.1 1013.5,491.7 1020.1,490.4 1026.7,489.2 1033.3,488.3 1040,487.4 1046.6,486.7 1053.2,486.1 1059.8,485.6 1066.4,485.1 1073,484.8 1079.6,484.5 1086.2,484.3 1092.8,484.1 1099.4,483.9 1106,483.8" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linejoin="round"/>
  <text x="822" y="546" font-family="ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace" font-size="15" fill="#A9B8CB">raw</text>
  <text x="872" y="546" font-family="ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace" font-size="15" font-weight="700" fill="#38BDF8">1-Euro filtered</text>
</svg>
<main class="card">
  <div class="brand">
    <svg viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="sh-mark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0EA5E9"/><stop offset="1" stop-color="#7E22CE"/></linearGradient></defs><rect width="60" height="60" rx="14" fill="url(#sh-mark)"/><text x="30" y="40" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif" font-size="25" font-weight="800" fill="#FFFFFF">SH</text></svg>
    <span>SpatialHand <i style="color:#38BDF8">Studio</i></span>
  </div>
  <span class="url">aariv.xyz/spatial-hand-studio</span>
  <h1>Pinch input you can <em style="color:#38BDF8">inspect</em></h1>
  <p class="lede">A browser-local 25-joint hand rig, 1-Euro filtered pinch state machine and curved window workspace for WebXR hand input.</p>
  <div class="chips">
    <span class="chip">25-joint hand rig</span>
    <span class="chip">1-Euro filter</span>
    <span class="chip">Pinch hysteresis</span>
    <span class="chip">Curved windows</span>
    <span class="chip">WebXR input bridge</span>
  </div>
</main>
</body>
</html>`;

/* ---------- PNG codec (8 bit RGB and RGBA, no interlacing) ---------- */

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePng(buf) {
  if (!buf.subarray(0, 8).equals(SIGNATURE)) throw new Error('not a PNG file');
  let width = 0;
  let height = 0;
  let channels = 0;
  const idat = [];
  for (let offset = 8; offset + 12 <= buf.length;) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (crc32(buf.subarray(offset + 4, offset + 8 + length)) !== buf.readUInt32BE(offset + 8 + length)) {
      throw new Error(`corrupt ${type} chunk`);
    }
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      const depth = data[8];
      const colorType = data[9];
      if (depth !== 8 || (colorType !== 2 && colorType !== 6)) throw new Error(`unsupported PNG format: depth ${depth}, type ${colorType}`);
      if (data[10] !== 0 || data[11] !== 0 || data[12] !== 0) throw new Error('unsupported PNG compression, filter or interlace');
      channels = colorType === 2 ? 3 : 4;
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = Buffer.alloc(height * stride);
  let pos = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = raw[pos];
    pos += 1;
    const row = pixels.subarray(y * stride, (y + 1) * stride);
    const prior = y ? pixels.subarray((y - 1) * stride, y * stride) : null;
    raw.copy(row, 0, pos, pos + stride);
    pos += stride;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? row[x - channels] : 0;
      const up = prior ? prior[x] : 0;
      const corner = prior && x >= channels ? prior[x - channels] : 0;
      if (filter === 1) row[x] = (row[x] + left) & 0xff;
      else if (filter === 2) row[x] = (row[x] + up) & 0xff;
      else if (filter === 3) row[x] = (row[x] + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) row[x] = (row[x] + paeth(left, up, corner)) & 0xff;
      else if (filter !== 0) throw new Error(`unsupported PNG filter ${filter}`);
    }
  }
  return { width, height, channels, pixels };
}

function encodePng({ width, height, channels, pixels }) {
  const stride = width * channels;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = channels === 3 ? 2 : 6;
  return Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* Averages each SCALE x SCALE block. Colors are weighted by alpha so transparent edges stay clean. */
function downsample(image) {
  const { channels, pixels } = image;
  const width = image.width / SCALE;
  const height = image.height / SCALE;
  const opaque = channels === 3 || !pixels.some((v, i) => i % 4 === 3 && v !== 255);
  const outChannels = opaque ? 3 : 4;
  const out = Buffer.alloc(width * height * outChannels);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let dy = 0; dy < SCALE; dy += 1) {
        for (let dx = 0; dx < SCALE; dx += 1) {
          const i = ((y * SCALE + dy) * image.width + x * SCALE + dx) * channels;
          const alpha = channels === 4 ? pixels[i + 3] : 255;
          r += pixels[i] * alpha;
          g += pixels[i + 1] * alpha;
          b += pixels[i + 2] * alpha;
          a += alpha;
        }
      }
      const o = (y * width + x) * outChannels;
      out[o] = Math.round(r / a);
      out[o + 1] = Math.round(g / a);
      out[o + 2] = Math.round(b / a);
      if (outChannels === 4) out[o + 3] = Math.round(a / (SCALE * SCALE));
    }
  }
  return { width, height, channels: outChannels, pixels: out };
}

/* ---------- Capture ---------- */

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error('Chrome not found; set CHROME_PATH to a Chrome or Chromium binary');
  return found;
}

function serveCard(html) {
  const body = Buffer.from(html, 'utf8');
  const server = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-length': body.length });
    res.end(body);
  });
  return new Promise((resolvePromise, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolvePromise({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

function capture(url, workDir) {
  const shot = join(workDir, 'capture.png');
  const args = [
    '--headless=new',
    `--user-data-dir=${join(workDir, 'profile')}`,
    `--screenshot=${shot}`,
    `--window-size=${WIDTH},${HEIGHT}`,
    `--force-device-scale-factor=${SCALE}`,
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-sync',
    '--disable-background-networking',
    '--disable-component-update',
    '--metrics-recording-only',
    '--mute-audio',
    '--lang=en-US',
    '--virtual-time-budget=2000',
    '--run-all-compositor-stages-before-draw',
    url,
  ];
  return new Promise((resolvePromise, reject) => {
    const chrome = spawn(findChrome(), args, { stdio: 'ignore' });
    const timer = setTimeout(() => {
      chrome.kill('SIGKILL');
      reject(new Error('Chrome capture timed out'));
    }, 60000);
    chrome.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    chrome.once('exit', (code) => {
      clearTimeout(timer);
      if (code === 0 && existsSync(shot)) resolvePromise(readFileSync(shot));
      else reject(new Error(`Chrome capture failed (exit ${code})`));
    });
  });
}

async function main() {
  const workDir = mkdtempSync(join(tmpdir(), 'og-preview-'));
  let handle = null;
  try {
    handle = await serveCard(CARD);
    const shot = await capture(handle.url, workDir);
    const image = decodePng(shot);
    if (image.width !== WIDTH * SCALE || image.height !== HEIGHT * SCALE) {
      throw new Error(`captured ${image.width}x${image.height}, expected ${WIDTH * SCALE}x${HEIGHT * SCALE}`);
    }
    const png = encodePng(downsample(image));
    mkdirSync(dirname(OUTPUT), { recursive: true });
    writeFileSync(OUTPUT, png);
    console.log(`${OUTPUT} ${WIDTH}x${HEIGHT} ${png.length} bytes sha256 ${createHash('sha256').update(png).digest('hex')}`);
  } finally {
    if (handle) {
      handle.server.closeAllConnections();
      await new Promise((done) => handle.server.close(done));
    }
    rmSync(workDir, { recursive: true, force: true });
  }
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => process.exit(130));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
