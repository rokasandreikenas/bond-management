import {
  CURRENCIES,
  generateSchedule,
  INTEREST_INTERVALS,
  type Currency,
  type InterestInterval,
} from '@bond/contract';
import { QueryTypes } from 'sequelize';
import type { Migration } from 'sequelize-cli';

type SeedBond = {
  name: string;
  ticker: string | null;
  countryCode: string;
  currency: Currency;
  nominalValue: string;
  totalSupply: string;
  interestInterval: InterestInterval;
  interestRate: string;
  issuedAt: string;
  matureAt: string;
  reference: string;
};

const PAYMENTS_PER_YEAR: Record<InterestInterval, bigint> = {
  annual: 1n,
  semiannual: 2n,
  quarterly: 4n,
  monthly: 12n,
};

const ISSUERS = [
  'Baltic Infrastructure',
  'Nordic Green Energy',
  'Vilnius City',
  'Riga Port Authority',
  'Tallinn Housing',
  'Kaunas Logistics',
];
const COUNTRIES = ['LT', 'LV', 'EE', 'SE', 'FI'];
const NOMINAL_VALUES = ['100.00', '1000.00', '50.00', '500.00', '250.50'];
const RATES = ['3.75', '4.2', '5', '2.875', '6.1'];

const appendixA: SeedBond = {
  name: 'Axiology Test Bond 2030',
  ticker: 'AXB2030',
  countryCode: 'LT',
  currency: 'EUR',
  nominalValue: '100.00',
  totalSupply: '10000',
  interestInterval: 'semiannual',
  interestRate: '3.75',
  issuedAt: '2026-09-01T00:00:00.000Z',
  matureAt: '2030-09-01T00:00:00.000Z',
  reference: 'Prospectus No. 12345',
};

const generatedBonds = () =>
  Array.from({ length: 30 }, (_, i): SeedBond => {
    const issuer = ISSUERS[i % ISSUERS.length]!;
    const month = `0${1 + (i % 9)}`;
    const issueYear = 2018 + (i % 9);
    const matureYear = issueYear + 3 + (i % 8);
    return {
      name: `${issuer} Bond ${matureYear}`,
      ticker:
        i % 4 === 3
          ? null
          : `${issuer.slice(0, 3).toUpperCase()}${matureYear}${i}`,
      countryCode: COUNTRIES[i % COUNTRIES.length]!,
      currency: CURRENCIES[i % CURRENCIES.length]!,
      nominalValue: NOMINAL_VALUES[i % NOMINAL_VALUES.length]!,
      totalSupply: String((i + 1) * 2500),
      interestInterval: INTEREST_INTERVALS[i % INTEREST_INTERVALS.length]!,
      interestRate: RATES[i % RATES.length]!,
      issuedAt: `${issueYear}-${month}-15T00:00:00.000Z`,
      matureAt: `${matureYear}-${month}-15T00:00:00.000Z`,
      reference: `Prospectus No. ${20000 + i}`,
    };
  });

const couponPayment = (bond: SeedBond) => {
  const nominalCents = BigInt(bond.nominalValue.replace('.', ''));
  const [whole = '0', fraction = ''] = bond.interestRate.split('.');
  const rateTenThousandths = BigInt(whole + fraction.padEnd(4, '0'));
  const cents =
    (nominalCents * BigInt(bond.totalSupply) * rateTenThousandths) /
    (1_000_000n * PAYMENTS_PER_YEAR[bond.interestInterval]);
  return `${cents / 100n}.${String(cents % 100n).padStart(2, '0')}`;
};

const toRow = (bond: SeedBond) => ({
  name: bond.name,
  ticker: bond.ticker,
  country_code: bond.countryCode,
  currency: bond.currency,
  nominal_value: bond.nominalValue,
  total_supply: bond.totalSupply,
  interest_interval: bond.interestInterval,
  interest_rate: bond.interestRate,
  issued_at: new Date(bond.issuedAt),
  mature_at: new Date(bond.matureAt),
  reference: bond.reference,
});

export const up: Migration['up'] = async (queryInterface) => {
  const bonds = [appendixA, ...generatedBonds()];

  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.bulkDelete('bonds', {}, { transaction });

    await queryInterface.bulkInsert('bonds', bonds.map(toRow), { transaction });
    const inserted = await queryInterface.sequelize.query<{
      id: string;
      reference: string;
    }>('SELECT id, reference FROM bonds', {
      type: QueryTypes.SELECT,
      transaction,
    });
    const idByReference = new Map(
      inserted.map((row) => [row.reference, row.id]),
    );

    const coupons = bonds.flatMap((bond) => {
      const totalPayment = couponPayment(bond);
      return generateSchedule(bond).map(({ no, payAt }) => ({
        bond_id: idByReference.get(bond.reference),
        no,
        pay_at: new Date(payAt),
        total_payment: totalPayment,
      }));
    });
    await queryInterface.bulkInsert('coupons', coupons, { transaction });
  });
};

export const down: Migration['down'] = async (queryInterface) => {
  await queryInterface.bulkDelete('bonds', {});
};
