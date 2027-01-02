// Waktu acuan demo (DEMO_NOW), jam server, dan validator UUID bersama.
const UUID_PATTERN = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i;

export function demoNow(): Date {
  const raw = process.env.DEMO_NOW?.trim();
  if (!raw) return new Date();
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? new Date(parsed) : new Date();
}

export function serverNow(): Date {
  return new Date();
}

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}
