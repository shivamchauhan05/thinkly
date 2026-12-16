export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function invalid(message) {
  return Object.assign(new Error(message), { status: 400 });
}

export function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
