// Bulk IBAN checksum validator (ISO 13616 mod-97), one pass over the bytes.
// Reads the single *.in file in /input, writes /output/<id>.out with one
// "CC VALID" / "CC INVALID" line per input line. argv[2]/argv[3], else
// MAKEFUN_INPUT_DIR/MAKEFUN_OUTPUT_DIR (grade-local --driver process),
// may override the input/output directories for local tests.
//
// No per-line strings, regex or BigInt. The first four characters are held
// back and appended after the tail, which is exactly the IBAN rotation; the
// running number is reduced mod 97 whenever it passes 1e7, so it stays a
// small exact integer and divisions stay rare. As soon as a line's verdict is
// certain (first two characters are not ASCII letters, a check digit is not
// a digit, an invalid character, or length over 34) the rest of the line is
// skipped straight to its LF. Answers are written byte-wise into a
// preallocated buffer.

import { readFileSync as read, writeFileSync as write, readdirSync as ls, mkdirSync as mkdir } from 'node:fs';

const inDir = process.argv[2] || process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.argv[3] || process.env.MAKEFUN_OUTPUT_DIR || '/output';
let name = '';
for (const f of ls(inDir)) if (f.endsWith('.in')) name = f;
let buf = read(inDir + '/' + name);
// The spec guarantees an LF after every line; add a sentinel if one is
// missing so the scan loops never need end-of-buffer checks.
if (buf.length > 0 && buf[buf.length - 1] !== 10) {
  buf = Buffer.concat([buf, Buffer.from('\n')]);
}
const len = buf.length;

// Output is at most 11 bytes per line; grow only if a test is mostly
// empty lines (the common case never grows).
let out = Buffer.allocUnsafe((len >> 1) + 1024);
let o = 0;
let i = 0;
while (i < len) {
  if (o + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2 + 1024);
    out.copy(bigger, 0, 0, o);
    out = bigger;
  }
  let c0 = 88; // 'X' until two leading ASCII letters are seen
  let c1 = 88;
  let valid = false;
  next: {
    // First non-space byte must be an ASCII letter, else XX INVALID.
    let b;
    do { b = buf[i++]; } while (b === 32);
    if (b === 10) break next;
    let v0;
    if (b >= 65 && b <= 90) { c0 = b; v0 = b - 55; }
    else if (b >= 97 && b <= 122) { c0 = b - 32; v0 = b - 87; }
    else { while (buf[i++] !== 10); break next; }

    // Second non-space byte: same rule.
    do { b = buf[i++]; } while (b === 32);
    if (b === 10) { c0 = 88; break next; }
    let v1;
    if (b >= 65 && b <= 90) { c1 = b; v1 = b - 55; }
    else if (b >= 97 && b <= 122) { c1 = b - 32; v1 = b - 87; }
    else { c0 = 88; while (buf[i++] !== 10); break next; }

    // Two check digits. The rotated head is the six decimal digits
    // v0 v1 d2 d3, appended after the tail at the end of the line.
    let head = v0 * 100 + v1;
    for (let k = 0; k < 2; k++) {
      do { b = buf[i++]; } while (b === 32);
      if (b === 10) break next;
      if (b < 48 || b > 57) { while (buf[i++] !== 10); break next; }
      head = head * 10 + b - 48;
    }

    // Tail (from character 4 on): accumulate the rotated number.
    let n = 4;
    let acc = 0;
    for (;;) {
      b = buf[i++];
      if (b >= 48 && b <= 57) {
        if (++n > 34) { while (buf[i++] !== 10); break next; }
        acc = acc * 10 + b - 48;
        if (acc > 10000000) acc %= 97;
      } else if (b === 32) {
        continue;
      } else if (b === 10) {
        break;
      } else {
        if (b >= 97 && b <= 122) b -= 32;
        if (b < 65 || b > 90 || ++n > 34) { while (buf[i++] !== 10); break next; }
        acc = acc * 100 + b - 55;
        if (acc > 10000000) acc %= 97;
      }
    }
    valid = n >= 15 && ((acc % 97) * 1000000 + head) % 97 === 1;
  }

  out[o] = c0;
  out[o + 1] = c1;
  out[o + 2] = 32;
  if (valid) {
    out[o + 3] = 86; out[o + 4] = 65; out[o + 5] = 76;
    out[o + 6] = 73; out[o + 7] = 68; out[o + 8] = 10;
    o += 9;
  } else {
    out[o + 3] = 73; out[o + 4] = 78; out[o + 5] = 86; out[o + 6] = 65;
    out[o + 7] = 76; out[o + 8] = 73; out[o + 9] = 68; out[o + 10] = 10;
    o += 11;
  }
}

const outPath = outDir + '/' + name.slice(0, -3) + '.out';
try {
  write(outPath, out.subarray(0, o));
} catch {
  mkdir(outDir, { recursive: true });
  write(outPath, out.subarray(0, o));
}
