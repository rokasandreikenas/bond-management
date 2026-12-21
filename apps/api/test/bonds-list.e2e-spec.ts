import type { BondListResponse, ValidationErrorResponse } from '@bond/contract';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { BondModel } from '../src/bonds/bond.model.js';
import { createTestApp, resetDatabase } from './app.js';

type SeedBond = {
  name: string;
  nominalValue: string;
  issuedAt: string;
  matureAt: string;
};

const seed = (bonds: SeedBond[]) =>
  BondModel.bulkCreate(
    bonds.map((bond) => ({
      ...bond,
      ticker: null,
      countryCode: 'LT',
      currency: 'EUR' as const,
      totalSupply: '1000',
      interestInterval: 'annual' as const,
      interestRate: '5',
      issuedAt: new Date(bond.issuedAt),
      matureAt: new Date(bond.matureAt),
      reference: 'Seed',
    })),
  );

describe('GET /bonds', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(() => app.close());
  beforeEach(async () => {
    await resetDatabase(app);
    await seed([
      {
        name: 'Alpha Green 2030',
        nominalValue: '1000.00',
        issuedAt: '2024-01-01T00:00:00.000Z',
        matureAt: '2030-01-01T00:00:00.000Z',
      },
      {
        name: 'Beta 50% Notes',
        nominalValue: '50.00',
        issuedAt: '2020-01-01T00:00:00.000Z',
        matureAt: '2022-01-01T00:00:00.000Z',
      },
      {
        name: 'Gamma 5000 Notes',
        nominalValue: '250.50',
        issuedAt: '2025-06-01T00:00:00.000Z',
        matureAt: '2035-01-01T00:00:00.000Z',
      },
      {
        name: 'Delta_Green',
        nominalValue: '100.00',
        issuedAt: '2019-01-01T00:00:00.000Z',
        matureAt: '2021-01-01T00:00:00.000Z',
      },
      {
        name: 'Epsilon green',
        nominalValue: '100.00',
        issuedAt: '2026-01-01T00:00:00.000Z',
        matureAt: '2040-01-01T00:00:00.000Z',
      },
    ]);
  });

  const list = async (query: string, status = 200) => {
    const response = await request(app.getHttpServer())
      .get(`/bonds?${query}`)
      .expect(status);
    return response.body as BondListResponse;
  };
  const names = (body: BondListResponse) => body.items.map((bond) => bond.name);

  it('paginates with the total count, newest issue first by default', async () => {
    const first = await list('size=2');
    const last = await list('size=2&page=3');

    expect(first).toMatchObject({ total: 5, page: 1, size: 2 });
    expect(names(first)).toEqual(['Epsilon green', 'Gamma 5000 Notes']);
    expect(names(last)).toEqual(['Delta_Green']);
    expect((await list('page=4&size=2')).items).toEqual([]);
  });

  it('maps rows to the contract shape', async () => {
    const { items } = await list('name=Alpha');

    expect(items).toEqual([
      {
        id: expect.any(String),
        name: 'Alpha Green 2030',
        ticker: null,
        countryCode: 'LT',
        currency: 'EUR',
        nominalValue: '1000.00',
        totalSupply: '1000',
        interestInterval: 'annual',
        interestRate: '5.0000',
        issuedAt: '2024-01-01T00:00:00.000Z',
        matureAt: '2030-01-01T00:00:00.000Z',
        reference: 'Seed',
        status: 'live',
        createdAt: expect.any(String),
      },
    ]);
  });

  it('filters by name, case-insensitively', async () => {
    expect(names(await list('name=GREEN&sort=issuedAt&order=asc'))).toEqual([
      'Delta_Green',
      'Alpha Green 2030',
      'Epsilon green',
    ]);
  });

  it('matches % and _ in the name literally', async () => {
    expect(names(await list(`name=${encodeURIComponent('50%')}`))).toEqual([
      'Beta 50% Notes',
    ]);
    expect(names(await list('name=a_Gr'))).toEqual(['Delta_Green']);
  });

  it('filters by derived status', async () => {
    expect(names(await list('status=matured&order=asc'))).toEqual([
      'Delta_Green',
      'Beta 50% Notes',
    ]);
    expect((await list('status=live')).total).toBe(3);
    expect((await list('status=live,matured')).total).toBe(5);
    expect((await list('status=live&status=matured')).total).toBe(5);
  });

  it('sorts by nominal value with id as a tie-breaker', async () => {
    const asc = await list('sort=nominalValue&order=asc');
    const desc = await list('sort=nominalValue&order=desc');

    expect(asc.items.map((bond) => bond.nominalValue)).toEqual([
      '50.00',
      '100.00',
      '100.00',
      '250.50',
      '1000.00',
    ]);
    expect(desc.items.map((bond) => bond.id)).toEqual(
      asc.items.map((bond) => bond.id).toReversed(),
    );
  });

  it('rejects an invalid query with 422', async () => {
    const body = (await list(
      'page=0&size=101&name=ab&status=pending&sort=name',
      422,
    )) as unknown as ValidationErrorResponse;

    expect(body.errors.map((error) => error.path)).toEqual([
      'page',
      'size',
      'name',
      'status.0',
      'sort',
    ]);
  });
});
