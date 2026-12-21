const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
// User-assigned and grouping codes that Intl still names (XA, QO, EU, …).
const NOT_COUNTRIES = /^(AA|Q[M-Z]|X[A-Z]|ZZ|EU|EZ|UN)$/;

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

export const COUNTRY_OPTIONS = LETTERS.flatMap((first) =>
  LETTERS.map((second) => first + second),
)
  .filter((code) => !NOT_COUNTRIES.test(code))
  .flatMap((code) => {
    const name = regionNames.of(code);
    return name && name !== code
      ? [{ value: code, label: `${name} (${code})` }]
      : [];
  })
  .toSorted((a, b) => a.label.localeCompare(b.label));
