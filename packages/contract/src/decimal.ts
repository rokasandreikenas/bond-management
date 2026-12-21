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
