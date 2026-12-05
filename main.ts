// Deterministic Node 22 standard-library entrypoint for make.fun news-image-20261205.
// Reads the bundled 1024x1024 editorial broadsheet image, verifies PNG integrity and gate caps,
// and writes byte-identical output to /output/entry.png (or $MAKEFUN_OUTPUT_DIR/entry.png).

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_BYTES = 1_048_576;
const MAX_DIMENSION = 1024;
const PNG_MAGIC = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function buildCrc32Table(): Uint32Array {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) >>> 0 : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
}

const CRC_TABLE = buildCrc32Table();

function crc32(slice: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < slice.length; i++) {
    c = CRC_TABLE[(c ^ slice[i]!) & 0xff]! ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function readUint32BE(buf: Uint8Array, offset: number): number {
  return (
    ((buf[offset]! << 24) |
      (buf[offset + 1]! << 16) |
      (buf[offset + 2]! << 8) |
      buf[offset + 3]!) >>>
    0
  );
}

function verifyPngPayload(data: Uint8Array): { width: number; height: number; chunks: number } {
  if (data.length === 0 || data.length > MAX_BYTES) {
    throw new Error(`Invalid image byte size: ${data.length} (limit ${MAX_BYTES})`);
  }
  if (data.length < 33) {
    throw new Error('PNG buffer truncated before header');
  }
  for (let i = 0; i < PNG_MAGIC.length; i++) {
    if (data[i] !== PNG_MAGIC[i]) {
      throw new Error('Image header does not match PNG signature');
    }
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let chunks = 0;
  let sawIhdr = false;
  let sawIdat = false;
  let sawIend = false;

  while (offset + 12 <= data.length) {
    const length = readUint32BE(data, offset);
    const typeStart = offset + 4;
    const dataStart = offset + 8;
    const crcStart = dataStart + length;
    if (crcStart + 4 > data.length) {
      throw new Error(`Truncated PNG chunk at offset ${offset}`);
    }

    const type = String.fromCharCode(
      data[typeStart]!,
      data[typeStart + 1]!,
      data[typeStart + 2]!,
      data[typeStart + 3]!
    );
    const expectedCrc = readUint32BE(data, crcStart);
    const actualCrc = crc32(data.subarray(typeStart, crcStart));
    if (expectedCrc !== actualCrc) {
      throw new Error(`PNG CRC mismatch in chunk ${type} at offset ${offset}`);
    }

    if (type === 'IHDR') {
      if (length !== 13) throw new Error('Invalid IHDR chunk length');
      width = readUint32BE(data, dataStart);
      height = readUint32BE(data, dataStart + 4);
      sawIhdr = true;
    } else if (type === 'IDAT') {
      sawIdat = true;
    } else if (type === 'IEND') {
      sawIend = true;
      offset = crcStart + 4;
      chunks++;
      break;
    }

    offset = crcStart + 4;
    chunks++;
  }

  if (!sawIhdr || !sawIdat || !sawIend) {
    throw new Error('PNG missing required IHDR, IDAT, or IEND chunk');
  }
  if (offset !== data.length) {
    throw new Error(`Unexpected trailing bytes after IEND: ${data.length - offset}`);
  }
  if (width < 1 || height < 1 || width > MAX_DIMENSION || height > MAX_DIMENSION) {
    throw new Error(`PNG dimensions ${width}x${height} exceed ${MAX_DIMENSION}x${MAX_DIMENSION}`);
  }

  return { width, height, chunks };
}

function run(): void {
  const repoRoot = dirname(fileURLToPath(import.meta.url));
  const sourceImagePath = resolve(repoRoot, 'entry.png');
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const destinationPath = join(outputDir, 'entry.png');

  const payload = readFileSync(sourceImagePath);
  const meta = verifyPngPayload(payload);

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(destinationPath, payload);

  if (process.env.MAKEFUN_VERIFY_VERBOSE === '1') {
    const digest = createHash('sha256').update(payload).digest('hex');
    console.error(
      `entry.png verified: ${meta.width}x${meta.height}, ${payload.length} bytes, ${meta.chunks} chunks, sha256=${digest}`
    );
  }
}

run();
