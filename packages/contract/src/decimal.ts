// Decimal strings are worked on as BigInt units; they never become JS numbers.
const DECIMAL = /^(0|[1-9]\d*)(\.\d+)?$/;

export const isDecimal = (value: string) => DECIMAL.test(value);

export const integerDigits = (value: string) => value.split('.')[0]!.length;

export const scaleOf = (value: string) => value.split('.')[1]?.length ?? 0;

const toUnits = (value: string, scale: number) => {
  const [integer = '0', fraction = ''] = value.split('.');
  return BigInt(integer + fraction.padEnd(scale, '0'));
};

export const compareDecimal = (a: string, b: string) => {
  const scale = Math.max(scaleOf(a), scaleOf(b));
  const diff = toUnits(a, scale) - toUnits(b, scale);
  return diff === 0n ? 0 : diff > 0n ? 1 : -1;
};

const fromUnits = (units: bigint, scale: number) => {
  if (scale === 0) return units.toString();
  const digits = units.toString().padStart(scale + 1, '0');
  return `${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
};

// Drops trailing zeros past `minScale`: 37500.000000 → 37500.00.
const trimmed = (units: bigint, scale: number, minScale: number) => {
  while (scale > minScale && units % 10n === 0n) {
    units /= 10n;
    scale -= 1;
  }
  return fromUnits(units, scale);
};

const product = (
  a: string,
  b: string,
  extraScale: number,
  minScale: number,
) => {
  if (!isDecimal(a) || !isDecimal(b)) return undefined;
  const units = toUnits(a, scaleOf(a)) * toUnits(b, scaleOf(b));
  return trimmed(units, scaleOf(a) + scaleOf(b) + extraScale, minScale);
};

export const multiplyDecimals = (a: string, b: string, minScale: number) =>
  product(a, b, 0, minScale);

// value × percent / 100, still exact.
export const percentOf = (value: string, percent: string, minScale: number) =>
  product(value, percent, 2, minScale);

export const sumDecimals = (values: string[], minScale: number) => {
  if (!values.every(isDecimal)) return undefined;
  const scale = Math.max(minScale, ...values.map(scaleOf));
  const units = values.reduce((sum, value) => sum + toUnits(value, scale), 0n);
  return trimmed(units, scale, minScale);
};

// value × numerator / denominator, rounded half up to `scale` places.
export const scaleDecimal = (
  value: string,
  numerator: bigint,
  denominator: bigint,
  scale: number,
) => {
  if (!isDecimal(value)) return undefined;
  const divisor = denominator * 10n ** BigInt(scaleOf(value));
  const shifted =
    toUnits(value, scaleOf(value)) * numerator * 10n ** BigInt(scale);
  return {
    value: fromUnits((shifted * 2n + divisor) / (divisor * 2n), scale),
    rounded: shifted % divisor !== 0n,
  };
};
