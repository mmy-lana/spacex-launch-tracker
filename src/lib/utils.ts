import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges Tailwind CSS classes with standard classnames without duplication conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats a raw number with standard zero-padding (e.g., 5 -> "05").
 */
export function padZero(num: number, targetLength = 2): string {
  return String(num).padStart(targetLength, '0');
}

/**
 * Formats ISO date strings into clean, human-readable UTC space-flight formats.
 * Example: "2026-08-04T12:00:00.000Z" -> "04 AUG 2026 | 12:00 UTC"
 */
export function formatSpaceDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return 'TBD';

  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'INVALID DATE';

  const day = padZero(date.getUTCDate());
  const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const month = monthNames[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  const hours = padZero(date.getUTCHours());
  const minutes = padZero(date.getUTCMinutes());

  return `${day} ${month} ${year} | ${hours}:${minutes} UTC`;
}

/**
 * Formats payload mass into metric kilograms and pounds.
 */
export function formatPayloadMass(kg?: number | null): string {
  if (!kg) return 'Payload Mass Unknown';
  const lbs = Math.round(kg * 2.20462);
  return `${kg.toLocaleString()} kg (${lbs.toLocaleString()} lbs)`;
}