export const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';
export const MIN_BASE = 2;
export const MAX_BASE = 36;

export class BaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BaseError';
  }
}

export interface ConvertOptions {
  group?: number;
  separator?: string;
  upper?: boolean;
}

export function assertBase(base: number): void {
  if (!Number.isInteger(base) || base < MIN_BASE || base > MAX_BASE) {
    throw new BaseError(`base must be an integer from ${MIN_BASE} to ${MAX_BASE}`);
  }
}

export function digitValue(char: string): number {
  return DIGITS.indexOf(char.toLowerCase());
}

export function parseInBase(raw: string, base: number): bigint {
  assertBase(base);
  const text = raw.trim();
  if (text.length === 0) {
    throw new BaseError('number is empty');
  }

  let sign = 1n;
  let index = 0;
  if (text[0] === '-' || text[0] === '+') {
    sign = text[0] === '-' ? -1n : 1n;
    index = 1;
  }

  let value = 0n;
  let seen = false;
  for (; index < text.length; index += 1) {
    const char = text[index];
    if (char === '_' || char === ' ') {
      continue;
    }
    const digit = digitValue(char);
    if (digit < 0 || digit >= base) {
      throw new BaseError(`invalid digit '${char}' for base ${base}`);
    }
    value = value * BigInt(base) + BigInt(digit);
    seen = true;
  }

  if (!seen) {
    throw new BaseError('number has no digits');
  }
  return sign * value;
}

export function formatInBase(value: bigint, base: number, upper = false): string {
  assertBase(base);
  const negative = value < 0n;
  let current = negative ? -value : value;
  const bigBase = BigInt(base);
  let output = '';

  do {
    const digit = Number(current % bigBase);
    output = DIGITS[digit] + output;
    current = current / bigBase;
  } while (current > 0n);

  if (upper) {
    output = output.toUpperCase();
  }
  return negative ? `-${output}` : output;
}

export function groupDigits(text: string, size = 4, separator = ' '): string {
  if (!Number.isInteger(size) || size <= 0) {
    return text;
  }
  const negative = text.startsWith('-');
  const body = negative ? text.slice(1) : text;
  const chunks: string[] = [];
  for (let end = body.length; end > 0; end -= size) {
    const start = Math.max(0, end - size);
    chunks.unshift(body.slice(start, end));
  }
  return `${negative ? '-' : ''}${chunks.join(separator)}`;
}

export function convert(raw: string, from: number, to: number, options: ConvertOptions = {}): string {
  const value = parseInBase(raw, from);
  const formatted = formatInBase(value, to, options.upper ?? false);
  return groupDigits(formatted, options.group ?? 0, options.separator ?? ' ');
}
