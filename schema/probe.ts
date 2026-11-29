import { closeSync, openSync, readFileSync, readSync } from "node:fs";

// Small synchronous readers for the build time media gate (schema/validate.ts). Node only.

/** Pixel size from a baseline or progressive JPEG's frame header, or undefined if none is found. */
export function jpegSize(file: string): { width: number; height: number } | undefined {
  const buf = readFileSync(file);
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return undefined;
  let at = 2;
  while (at + 9 < buf.length) {
    if (buf[at] !== 0xff) return undefined;
    const marker = buf[at + 1]!;
    // SOF0 to SOF15 carry the size; C4 (DHT), C8 (JPG) and CC (DAC) share the range but do not.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(at + 5), width: buf.readUInt16BE(at + 7) };
    }
    at += 2 + buf.readUInt16BE(at + 2);
  }
  return undefined;
}

/** Length in seconds from an MP4's `mvhd` box. Encodes use `faststart`, so it sits near the start. */
export function mp4Duration(file: string): number | undefined {
  const head = Buffer.alloc(4 * 1024 * 1024);
  const fd = openSync(file, "r");
  let read: number;
  try {
    read = readSync(fd, head, 0, head.length, 0);
  } finally {
    closeSync(fd);
  }
  const at = head.subarray(0, read).indexOf("mvhd");
  if (at < 0) return undefined;
  const version = head[at + 4];
  if (version === 1) {
    const timescale = head.readUInt32BE(at + 4 + 4 + 16);
    const duration = Number(head.readBigUInt64BE(at + 4 + 4 + 16 + 4));
    return timescale ? duration / timescale : undefined;
  }
  const timescale = head.readUInt32BE(at + 4 + 4 + 8);
  const duration = head.readUInt32BE(at + 4 + 4 + 8 + 4);
  return timescale ? duration / timescale : undefined;
}
