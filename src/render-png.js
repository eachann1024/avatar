import { hexToRgb, mixHex } from './catalog.js';

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf, start, len) {
  let c = 0xffffffff;
  const end = start + len;
  for (let i = start; i < end; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function writeU32(arr, off, val) {
  arr[off] = (val >>> 24) & 0xff;
  arr[off + 1] = (val >>> 16) & 0xff;
  arr[off + 2] = (val >>> 8) & 0xff;
  arr[off + 3] = val & 0xff;
}

function makeChunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  writeU32(out, 0, data.length);
  out[4] = type.charCodeAt(0);
  out[5] = type.charCodeAt(1);
  out[6] = type.charCodeAt(2);
  out[7] = type.charCodeAt(3);
  out.set(data, 8);
  writeU32(out, 8 + data.length, crc32(out, 4, 4 + data.length));
  return out;
}

async function deflateZlib(u8) {
  const cs = new CompressionStream('deflate');
  const w = cs.writable.getWriter();
  w.write(u8);
  w.close();
  return new Uint8Array(await new Response(cs.readable).arrayBuffer());
}

export async function decompressRawRgba(compressedStreamOrBuf) {
  const ds = new DecompressionStream('deflate-raw');
  const stream =
    compressedStreamOrBuf instanceof ReadableStream
      ? compressedStreamOrBuf.pipeThrough(ds)
      : new Response(compressedStreamOrBuf).body.pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function clamp255(v) {
  return v <= 0 ? 0 : v >= 255 ? 255 : v | 0;
}

export async function renderRasterPng(resolved, compressedRaw) {
  const { backdrop, lighting, frame, size } = resolved;
  const SRC = 512;
  const S = size;
  const rgba = await decompressRawRgba(compressedRaw);

  const isPorcelain = lighting === 'porcelain';
  const isRim = lighting === 'rim';
  const isWarm = lighting === 'warm';
  const isTrans = backdrop.transparent;

  const cMidHex = isPorcelain ? mixHex('#F7F7F9', backdrop.l, 0.25) : backdrop.l;
  const cEndHex = isPorcelain ? mixHex('#ECEEF2', backdrop.d, 0.22) : backdrop.d;
  const [mR, mG, mB] = hexToRgb(cMidHex);
  const [eR, eG, eB] = hexToRgb(cEndHex);
  const bgCx = isPorcelain ? 0.5 : 0.3;
  const bgCy = isPorcelain ? 0.26 : 0.18;
  const midStop = isPorcelain ? 0.68 : 0.52;
  const invMid = 1 / midStop;
  const invRest = 1 / (1 - midStop);

  const rowStride = 1 + S * 4;
  const scanlines = new Uint8Array(S * rowStride);
  const invS = 1 / S;
  const aaWidth = Math.max(0.005, 1.6 * invS);
  const aaLow = 1 - aaWidth;
  const invAa = 1 / aaWidth;
  const isCircle = frame.id === 'circle';
  const isSquircle = frame.id === 'squircle';

  for (let y = 0; y < S; y++) {
    const rowOff = y * rowStride;
    scanlines[rowOff] = 0; // PNG filter None (fast & compresses well with native deflate)
    const ny = (y + 0.5) * invS;
    const ay = Math.abs(ny * 2 - 1);
    const ay2 = ay * ay;
    const ay4 = ay2 * ay2;

    const bgDy = ny - bgCy;
    const bgDy2 = bgDy * bgDy;

    // Precompute source Y mapping (exact when S === 512, smooth bilinear when S < 512)
    let sy0 = y;
    let sy1 = y;
    let fy = 0;
    if (S !== SRC) {
      const syf = (y + 0.5) * (SRC / S) - 0.5;
      sy0 = Math.max(0, Math.min(SRC - 1, Math.floor(syf)));
      sy1 = Math.min(SRC - 1, sy0 + 1);
      fy = Math.max(0, syf - sy0);
    }

    for (let x = 0; x < S; x++) {
      const nx = (x + 0.5) * invS;
      let mask = 255;
      if (isCircle) {
        const ax = Math.abs(nx * 2 - 1);
        const sd = Math.sqrt(ax * ax + ay2);
        if (sd >= 1) continue;
        if (sd > aaLow) mask = Math.round((1 - sd) * invAa * 255);
      } else if (isSquircle) {
        const ax = Math.abs(nx * 2 - 1);
        const ax2 = ax * ax;
        const sd = Math.pow(ax2 * ax2 + ay4, 0.25);
        if (sd >= 1) continue;
        if (sd > aaLow) mask = Math.round((1 - sd) * invAa * 255);
      }

      // Sample portrait RGBA
      let fr, fg, fb, fa;
      if (S === SRC) {
        const off = (y * SRC + x) * 4;
        fr = rgba[off];
        fg = rgba[off + 1];
        fb = rgba[off + 2];
        fa = rgba[off + 3];
      } else {
        const sxf = (x + 0.5) * (SRC / S) - 0.5;
        const sx0 = Math.max(0, Math.min(SRC - 1, Math.floor(sxf)));
        const sx1 = Math.min(SRC - 1, sx0 + 1);
        const fx = Math.max(0, sxf - sx0);
        const i00 = (sy0 * SRC + sx0) * 4;
        const i10 = (sy0 * SRC + sx1) * 4;
        const i01 = (sy1 * SRC + sx0) * 4;
        const i11 = (sy1 * SRC + sx1) * 4;
        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;
        fa = rgba[i00 + 3] * w00 + rgba[i10 + 3] * w10 + rgba[i01 + 3] * w01 + rgba[i11 + 3] * w11;
        if (fa > 0.5) {
          // Premultiplied interpolation avoids dark fringes on edges
          const a00 = rgba[i00 + 3] * w00;
          const a10 = rgba[i10 + 3] * w10;
          const a01 = rgba[i01 + 3] * w01;
          const a11 = rgba[i11 + 3] * w11;
          const invFa = 1 / fa;
          fr = (rgba[i00] * a00 + rgba[i10] * a10 + rgba[i01] * a01 + rgba[i11] * a11) * invFa;
          fg = (rgba[i00 + 1] * a00 + rgba[i10 + 1] * a10 + rgba[i01 + 1] * a01 + rgba[i11 + 1] * a11) * invFa;
          fb = (rgba[i00 + 2] * a00 + rgba[i10 + 2] * a10 + rgba[i01 + 2] * a01 + rgba[i11 + 2] * a11) * invFa;
        } else {
          fr = fg = fb = 0;
        }
      }

      // Apply studio foreground lighting grade when pixel is visible
      if (fa > 0) {
        if (isWarm) {
          const r0 = fr, g0 = fg, b0 = fb;
          fr = r0 * 1.05 + g0 * 0.04 + b0 * 0.01;
          fg = r0 * 0.02 + g0 * 1.01 + b0 * 0.01;
          fb = r0 * 0.01 + g0 * 0.02 + b0 * 0.91;
        } else if (isRim) {
          fr = (fr - 128) * 1.04 + 128;
          fg = (fg - 128) * 1.04 + 128;
          fb = (fb - 128) * 1.06 + 130;
        }
      }

      const outOff = rowOff + 1 + x * 4;
      if (isTrans) {
        const outA = Math.round((fa * mask) / 255);
        if (outA > 0) {
          scanlines[outOff] = clamp255(fr);
          scanlines[outOff + 1] = clamp255(fg);
          scanlines[outOff + 2] = clamp255(fb);
          scanlines[outOff + 3] = outA;
        }
        continue;
      }

      // Compute radial studio backdrop gradient
      const bgDx = nx - bgCx;
      const dist = Math.min(1, Math.sqrt(bgDx * bgDx + bgDy2) / 0.85);
      let br, bg, bb;
      if (dist <= midStop) {
        const t = dist * invMid;
        br = 255 + (mR - 255) * t;
        bg = 255 + (mG - 255) * t;
        bb = 255 + (mB - 255) * t;
      } else {
        const t = (dist - midStop) * invRest;
        br = mR + (eR - mR) * t;
        bg = mG + (eG - mG) * t;
        bb = mB + (eB - mB) * t;
      }

      // Lighting halo overlay on backdrop
      if (isRim) {
        const d1 = Math.sqrt((nx - 0.82) * (nx - 0.82) + (ny - 0.16) * (ny - 0.16)) / 0.48;
        if (d1 < 1) {
          const w1 = (1 - d1) * 0.18;
          br = br * (1 - w1);
          bg = bg * (1 - w1);
          bb = bb * (1 - w1) + 255 * w1;
        }
        const d2 = Math.sqrt((nx - 0.18) * (nx - 0.18) + (ny - 0.88) * (ny - 0.88)) / 0.46;
        if (d2 < 1) {
          const w2 = (1 - d2) * 0.6;
          br += (255 - br) * w2;
          bg += (255 - bg) * w2;
          bb += (255 - bb) * w2;
        }
      } else if (isWarm) {
        const d1 = Math.sqrt((nx - 0.22) * (nx - 0.22) + (ny - 0.14) * (ny - 0.14)) / 0.58;
        if (d1 < 1) {
          const w1 = (1 - d1) * 0.42;
          br += (255 - br) * w1;
          bg += (206 - bg) * w1;
          bb += (132 - bb) * w1;
        }
      } else if (isPorcelain) {
        const d1 = Math.sqrt((nx - 0.5) * (nx - 0.5) + (ny - 0.1) * (ny - 0.1)) / 0.55;
        if (d1 < 1) {
          const w1 = (1 - d1) * 0.82;
          br += (255 - br) * w1;
          bg += (255 - bg) * w1;
          bb += (255 - bb) * w1;
        }
      } else {
        const d1 = Math.sqrt((nx - 0.28) * (nx - 0.28) + (ny - 0.12) * (ny - 0.12)) / 0.52;
        if (d1 < 1) {
          const w1 = (1 - d1) * 0.65;
          br += (255 - br) * w1;
          bg += (255 - bg) * w1;
          bb += (255 - bb) * w1;
        }
      }

      const sa = fa / 255;
      const invA = 1 - sa;
      scanlines[outOff] = clamp255(fr * sa + br * invA);
      scanlines[outOff + 1] = clamp255(fg * sa + bg * invA);
      scanlines[outOff + 2] = clamp255(fb * sa + bb * invA);
      scanlines[outOff + 3] = mask;
    }
  }

  const ihdr = new Uint8Array(13);
  writeU32(ihdr, 0, S);
  writeU32(ihdr, 4, S);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = await deflateZlib(scanlines);
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const cIHDR = makeChunk('IHDR', ihdr);
  const cIDAT = makeChunk('IDAT', compressed);
  const cIEND = makeChunk('IEND', new Uint8Array(0));

  const png = new Uint8Array(sig.length + cIHDR.length + cIDAT.length + cIEND.length);
  let p = 0;
  png.set(sig, p); p += sig.length;
  png.set(cIHDR, p); p += cIHDR.length;
  png.set(cIDAT, p); p += cIDAT.length;
  png.set(cIEND, p);
  return png;
}
