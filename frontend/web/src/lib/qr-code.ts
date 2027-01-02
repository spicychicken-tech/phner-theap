/**
 * Pure TypeScript ISO/IEC 18004 Byte-mode QR Code matrix generator (Versions 1–12, ECC Level M).
 * Zero external runtime dependencies.
 */

export interface QrMatrix {
  version: number;
  size: number;
  modules: boolean[][];
}

interface BlockGroup {
  count: number;
  dataCodewords: number;
  ecCodewords: number;
}

interface VersionSpec {
  version: number;
  alignmentCenters: readonly number[];
  groups: readonly BlockGroup[];
  remainderBits: number;
}

const VERSION_SPECS: readonly VersionSpec[] = [
  { version: 1, alignmentCenters: [], groups: [{ count: 1, dataCodewords: 16, ecCodewords: 10 }], remainderBits: 0 },
  { version: 2, alignmentCenters: [6, 18], groups: [{ count: 1, dataCodewords: 28, ecCodewords: 16 }], remainderBits: 7 },
  { version: 3, alignmentCenters: [6, 22], groups: [{ count: 1, dataCodewords: 44, ecCodewords: 26 }], remainderBits: 7 },
  { version: 4, alignmentCenters: [6, 26], groups: [{ count: 2, dataCodewords: 32, ecCodewords: 18 }], remainderBits: 7 },
  { version: 5, alignmentCenters: [6, 30], groups: [{ count: 2, dataCodewords: 43, ecCodewords: 24 }], remainderBits: 7 },
  { version: 6, alignmentCenters: [6, 34], groups: [{ count: 4, dataCodewords: 27, ecCodewords: 16 }], remainderBits: 7 },
  { version: 7, alignmentCenters: [6, 22, 38], groups: [{ count: 4, dataCodewords: 31, ecCodewords: 18 }], remainderBits: 0 },
  {
    version: 8,
    alignmentCenters: [6, 24, 42],
    groups: [
      { count: 2, dataCodewords: 38, ecCodewords: 22 },
      { count: 2, dataCodewords: 39, ecCodewords: 22 },
    ],
    remainderBits: 0,
  },
  {
    version: 9,
    alignmentCenters: [6, 26, 46],
    groups: [
      { count: 3, dataCodewords: 36, ecCodewords: 22 },
      { count: 2, dataCodewords: 37, ecCodewords: 22 },
    ],
    remainderBits: 0,
  },
  {
    version: 10,
    alignmentCenters: [6, 28, 50],
    groups: [
      { count: 4, dataCodewords: 43, ecCodewords: 26 },
      { count: 1, dataCodewords: 44, ecCodewords: 26 },
    ],
    remainderBits: 0,
  },
  {
    version: 11,
    alignmentCenters: [6, 30, 54],
    groups: [
      { count: 1, dataCodewords: 50, ecCodewords: 30 },
      { count: 4, dataCodewords: 51, ecCodewords: 30 },
    ],
    remainderBits: 0,
  },
  {
    version: 12,
    alignmentCenters: [6, 32, 58],
    groups: [
      { count: 6, dataCodewords: 36, ecCodewords: 22 },
      { count: 2, dataCodewords: 37, ecCodewords: 22 },
    ],
    remainderBits: 0,
  },
];

// GF(256) lookup tables with primitive polynomial 0x11D
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let value = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = value;
    GF_LOG[value] = i;
    value <<= 1;
    if (value & 0x100) {
      value ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data: Uint8Array, ecCount: number): Uint8Array {
  const generator = rsGeneratorPoly(ecCount);
  const buffer = new Uint8Array(data.length + ecCount);
  buffer.set(data, 0);

  for (let i = 0; i < data.length; i++) {
    const factor = buffer[i];
    if (factor === 0) continue;
    for (let j = 1; j < generator.length; j++) {
      buffer[i + j] ^= gfMul(generator[j], factor);
    }
  }
  return buffer.slice(data.length);
}

function totalDataCodewords(spec: VersionSpec): number {
  return spec.groups.reduce(
    (sum, group) => sum + group.count * group.dataCodewords,
    0
  );
}

export function canEncodeQr(text: string) {
  const largest = VERSION_SPECS[VERSION_SPECS.length - 1];
  return new TextEncoder().encode(text).length <= totalDataCodewords(largest) - 3;
}

function pickVersion(byteLength: number): VersionSpec {
  for (const spec of VERSION_SPECS) {
    const charCountBits = spec.version <= 9 ? 8 : 16;
    const totalBits = totalDataCodewords(spec) * 8;
    const headerBits = 4 + charCountBits;
    if (headerBits + byteLength * 8 <= totalBits) {
      return spec;
    }
  }
  throw new Error(
    `QR payload too long (${byteLength} bytes; max supported is 287 bytes)`
  );
}

function encodeDataCodewords(bytes: Uint8Array, spec: VersionSpec): Uint8Array {
  const totalBytes = totalDataCodewords(spec);
  const charCountBits = spec.version <= 9 ? 8 : 16;
  const bits: number[] = [];

  const pushBits = (value: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) {
      bits.push((value >>> i) & 1);
    }
  };

  // Mode indicator 0100 (Byte mode)
  pushBits(0b0100, 4);
  pushBits(bytes.length, charCountBits);
  for (const byte of bytes) {
    pushBits(byte, 8);
  }

  const maxBits = totalBytes * 8;
  const terminator = Math.min(4, maxBits - bits.length);
  pushBits(0, terminator);

  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const codewords = new Uint8Array(totalBytes);
  for (let i = 0; i < bits.length / 8; i++) {
    let val = 0;
    for (let b = 0; b < 8; b++) {
      val = (val << 1) | bits[i * 8 + b];
    }
    codewords[i] = val;
  }

  const padBytes = [0xec, 0x11];
  let padIndex = 0;
  for (let i = bits.length / 8; i < totalBytes; i++) {
    codewords[i] = padBytes[padIndex % 2];
    padIndex++;
  }

  return codewords;
}

function buildFinalBitStream(data: Uint8Array, spec: VersionSpec): number[] {
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;

  for (const group of spec.groups) {
    for (let i = 0; i < group.count; i++) {
      const slice = data.slice(offset, offset + group.dataCodewords);
      offset += group.dataCodewords;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeEc(slice, group.ecCodewords));
    }
  }

  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  const maxEcLen = Math.max(...ecBlocks.map((b) => b.length));
  const finalBytes: number[] = [];

  for (let col = 0; col < maxDataLen; col++) {
    for (const block of dataBlocks) {
      if (col < block.length) finalBytes.push(block[col]);
    }
  }
  for (let col = 0; col < maxEcLen; col++) {
    for (const block of ecBlocks) {
      if (col < block.length) finalBytes.push(block[col]);
    }
  }

  const stream: number[] = [];
  for (const byte of finalBytes) {
    for (let b = 7; b >= 0; b--) {
      stream.push((byte >>> b) & 1);
    }
  }
  for (let r = 0; r < spec.remainderBits; r++) {
    stream.push(0);
  }
  return stream;
}

function computeFormatBits(maskPattern: number): number {
  // ECC Level M = 0b00
  const data = (0b00 << 3) | (maskPattern & 0b111);
  let rem = data << 10;
  const gen = 0x537;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) {
      rem ^= gen << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionBits(version: number): number {
  let rem = version << 12;
  const gen = 0x1f25;
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) {
      rem ^= gen << (i - 12);
    }
  }
  return (version << 12) | rem;
}

function createFunctionGrid(spec: VersionSpec): {
  size: number;
  modules: boolean[][];
  isFunction: boolean[][];
} {
  const size = 17 + 4 * spec.version;
  const modules = Array.from({ length: size }, () => Array(size).fill(false));
  const isFunction = Array.from({ length: size }, () => Array(size).fill(false));

  const setFunc = (r: number, c: number, dark: boolean) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      modules[r][c] = dark;
      isFunction[r][c] = true;
    }
  };

  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const isDark =
          dr >= 0 &&
          dr <= 6 &&
          dc >= 0 &&
          dc <= 6 &&
          (dr === 0 ||
            dr === 6 ||
            dc === 0 ||
            dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFunc(r, c, isDark);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns
  const centers = spec.alignmentCenters;
  for (const rCenter of centers) {
    for (const cCenter of centers) {
      const overlapsTopLeft = rCenter === 6 && cCenter === 6;
      const overlapsTopRight = rCenter === 6 && cCenter === size - 7;
      const overlapsBottomLeft = rCenter === size - 7 && cCenter === 6;
      if (overlapsTopLeft || overlapsTopRight || overlapsBottomLeft) continue;

      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFunc(rCenter + dr, cCenter + dc, dist !== 1);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0;
    setFunc(6, i, dark);
    setFunc(i, 6, dark);
  }

  // Dark module
  setFunc(size - 8, 8, true);

  // Reserve format information cells
  for (let i = 0; i <= 8; i++) {
    if (!isFunction[8][i]) setFunc(8, i, false);
    if (!isFunction[i][8]) setFunc(i, 8, false);
  }
  for (let i = 0; i < 8; i++) {
    setFunc(8, size - 1 - i, false);
    if (i < 7) {
      setFunc(size - 1 - i, 8, false);
    }
  }

  // Version information (Versions 7–12)
  if (spec.version >= 7) {
    const verBits = computeVersionBits(spec.version);
    for (let i = 0; i < 18; i++) {
      const bit = ((verBits >>> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = (i % 3) + size - 11;
      setFunc(a, b, bit);
      setFunc(b, a, bit);
    }
  }

  return { size, modules, isFunction };
}

function shouldMask(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return false;
  }
}

function writeFormatBits(modules: boolean[][], size: number, mask: number) {
  const format = computeFormatBits(mask);
  const bitAt = (i: number) => ((format >>> i) & 1) === 1;

  // The low bits run down column 8, then left along row 8, skipping timing cells.
  for (let i = 0; i <= 5; i++) modules[i][8] = bitAt(i);
  modules[7][8] = bitAt(6);
  modules[8][8] = bitAt(7);
  modules[8][7] = bitAt(8);
  for (let i = 9; i < 15; i++) modules[8][14 - i] = bitAt(i);

  // Bottom-left & top-right
  for (let i = 0; i < 8; i++) modules[8][size - 1 - i] = bitAt(i);
  for (let i = 8; i < 15; i++) modules[size - 15 + i][8] = bitAt(i);
}

function computePenalty(modules: boolean[][], size: number): number {
  let penalty = 0;

  // N1: 5+ consecutive same-color modules in rows & columns
  for (let r = 0; r < size; r++) {
    let runColor = modules[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (modules[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  for (let c = 0; c < size; c++) {
    let runColor = modules[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (modules[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // N2: 2x2 same-color blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const color = modules[r][c];
      if (
        modules[r][c + 1] === color &&
        modules[r + 1][c] === color &&
        modules[r + 1][c + 1] === color
      ) {
        penalty += 3;
      }
    }
  }

  // N3: 1:1:3:1:1 finder-like patterns
  const matchFinder = (line: boolean[], i: number): boolean => {
    const p1 = [true, false, true, true, true, false, true, false, false, false, false];
    const p2 = [false, false, false, false, true, false, true, true, true, false, true];
    let m1 = true;
    let m2 = true;
    for (let k = 0; k < 11; k++) {
      if (line[i + k] !== p1[k]) m1 = false;
      if (line[i + k] !== p2[k]) m2 = false;
    }
    return m1 || m2;
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c <= size - 11; c++) {
      if (matchFinder(modules[r], c)) penalty += 40;
    }
  }
  const colLine = new Array<boolean>(size);
  for (let c = 0; c < size; c++) {
    for (let r = 0; r < size; r++) colLine[r] = modules[r][c];
    for (let r = 0; r <= size - 11; r++) {
      if (matchFinder(colLine, r)) penalty += 40;
    }
  }

  // N4: dark module ratio deviation from 50%
  let darkCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) darkCount++;
    }
  }
  const total = size * size;
  const k = Math.floor(Math.abs(darkCount * 20 - total * 10) / total);
  penalty += k * 10;

  return penalty;
}

export function generateQrMatrix(text: string): QrMatrix {
  const bytes = new TextEncoder().encode(text);
  const spec = pickVersion(bytes.length);
  const codewords = encodeDataCodewords(bytes, spec);
  const bitStream = buildFinalBitStream(codewords, spec);
  const { size, modules: baseModules, isFunction } = createFunctionGrid(spec);

  // Place data bits in zig-zag order
  let bitIndex = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      const upward = ((right + 1) & 2) === 0;
      const r = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        if (isFunction[r][c]) continue;
        const bit = bitIndex < bitStream.length ? bitStream[bitIndex++] === 1 : false;
        baseModules[r][c] = bit;
      }
    }
  }

  let bestMask = 0;
  let bestPenalty = Number.POSITIVE_INFINITY;
  let bestModules = baseModules;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseModules.map((row, r) =>
      row.map((val, c) =>
        isFunction[r][c] ? val : val !== shouldMask(mask, r, c)
      )
    );
    writeFormatBits(candidate, size, mask);
    const penalty = computePenalty(candidate, size);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  void bestMask;
  return {
    version: spec.version,
    size,
    modules: bestModules,
  };
}

export function renderQrSvgString(
  text: string,
  options?: { fgColor?: string; bgColor?: string; quietZone?: number }
): string {
  const fgColor = options?.fgColor ?? "#48232d";
  const bgColor = options?.bgColor ?? "#ffffff";
  const quietZone = options?.quietZone ?? 4;
  const matrix = generateQrMatrix(text);
  const totalSize = matrix.size + quietZone * 2;

  const rects: string[] = [];
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (matrix.modules[r][c]) {
        rects.push(
          `<rect x="${c + quietZone}" y="${r + quietZone}" width="1" height="1" />`
        );
      }
    }
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalSize} ${totalSize}" shape-rendering="crispEdges">`,
    `<rect width="${totalSize}" height="${totalSize}" fill="${bgColor}" />`,
    `<g fill="${fgColor}">${rects.join("")}</g>`,
    `</svg>`,
  ].join("");
}
