import type {
  BondWithCouponsDto,
  ValidationErrorResponse,
} from '@bond/contract';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { BondModel } from '../src/bonds/bond.model.js';
import { CouponModel } from '../src/bonds/coupon.model.js';
import { appendixA, createTestApp, resetDatabase } from './app.js';

describe('POST /bonds', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(() => app.close());
  beforeEach(() => resetDatabase(app));

  const post = (body: unknown) =>
    request(app.getHttpServer())
      .post('/bonds')
      .send(body as object);

  it('creates the Appendix A bond with its 8 coupons', async () => {
    const response = await post(appendixA()).expect(201);
    const bond = response.body as BondWithCouponsDto;

    expect(bond).toMatchObject({
      name: 'Axiology Test Bond 2030',
      ticker: 'AXB2030',
      countryCode: 'LT',
      currency: 'EUR',
      nominalValue: '100.00',
      totalSupply: '10000',
      interestInterval: 'semiannual',
      interestRate: '3.7500',
      issuedAt: '2026-09-01T00:00:00.000Z',
      matureAt: '2030-09-01T00:00:00.000Z',
      reference: 'Prospectus No. 12345',
      status: 'live',
    });
    expect(bond.coupons).toMatchObject([
      { no: 1, payAt: '2027-02-28T00:00:00.000Z', totalPayment: '18750.00' },
      { no: 2, payAt: '2027-08-27T00:00:00.000Z', totalPayment: '18750.00' },
      { no: 3, payAt: '2028-02-23T00:00:00.000Z', totalPayment: '18750.00' },
      { no: 4, payAt: '2028-08-21T00:00:00.000Z', totalPayment: '18750.00' },
      { no: 5, payAt: '2029-02-17T00:00:00.000Z', totalPayment: '18750.00' },
      { no: 6, payAt: '2029-08-16T00:00:00.000Z', totalPayment: '18750.00' },
      { no: 7, payAt: '2030-02-12T00:00:00.000Z', totalPayment: '18750.00' },
      { no: 8, payAt: '2030-08-11T00:00:00.000Z', totalPayment: '18750.00' },
    ]);
    expect(await CouponModel.count({ where: { bondId: bond.id } })).toBe(8);
  });

  it('returns amounts exactly as stored', async () => {
    const response = await post({
      ...appendixA(),
      nominalValue: '999999999999999999.99',
      totalSupply: '999999999999999999',
      interestRate: '0.0001',
      coupons: undefined,
    }).expect(201);

    expect(response.body).toMatchObject({
      nominalValue: '999999999999999999.99',
      totalSupply: '999999999999999999',
      interestRate: '0.0001',
      coupons: [],
    });
  });

  it('accepts the maximum of 1200 coupons in one body', async () => {
    const coupons = Array.from({ length: 1200 }, (_, i) => ({
      no: i + 1,
      payAt: new Date(Date.UTC(2027, 0, 1 + i)).toISOString(),
      totalPayment: '999999999999999999.99',
    }));
    const response = await post({
      ...appendixA(),
      matureAt: '2031-01-01T00:00:00.000Z',
      coupons,
    }).expect(201);

    expect((response.body as BondWithCouponsDto).coupons).toHaveLength(1200);
  });

  it('rejects an invalid bond with 422 and field paths', async () => {
    const input = appendixA();
    const coupons = input.coupons!;
    coupons[2]!.no = 7;
    coupons[3]!.payAt = '2026-08-01T00:00:00.000Z';

    const response = await post({
      ...input,
      matureAt: '2030-08-01T00:00:00.000Z',
      coupons,
    }).expect(422);
    const body = response.body as ValidationErrorResponse;

    expect(body.message).toBe('Validation failed');
    expect(body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: 'coupons.2.no',
          rule: 'couponsNoSequential',
        }),
        expect.objectContaining({
          path: 'coupons.3.payAt',
          rule: 'isAfterIssueDate',
        }),
        expect.objectContaining({
          path: 'matureAt',
          rule: 'isAfterCouponDates',
        }),
      ]),
    );
    expect(await BondModel.count()).toBe(0);
  });

  it('rejects field-level errors with 422', async () => {
    const response = await post({
      ...appendixA(),
      ticker: 'axb',
      totalSupply: 10000,
    }).expect(422);

    expect(
      (response.body as ValidationErrorResponse).errors.map(
        (error) => error.path,
      ),
    ).toEqual(['ticker', 'totalSupply']);
  });

  it('rejects a duplicate ticker with 409', async () => {
    await post(appendixA()).expect(201);

    const response = await post({ ...appendixA(), name: 'Another' }).expect(
      409,
    );

    expect(response.body).toEqual({
      message: 'Ticker is already taken',
      errors: [
        { path: 'ticker', rule: 'unique', message: 'Ticker is already taken' },
      ],
    });
    expect(await BondModel.count()).toBe(1);
  });

  it('allows several bonds without a ticker', async () => {
    const { ticker: _, ...input } = appendixA();
    await post(input).expect(201);
    await post({ ...input, ticker: '' }).expect(201);

    expect(await BondModel.count({ where: { ticker: null } })).toBe(2);
  });

  it('leaves no bond behind when the coupons fail to insert', async () => {
    vi.spyOn(CouponModel, 'bulkCreate').mockRejectedValueOnce(
      new Error('coupon insert failed'),
    );

    await post(appendixA()).expect(500);

    expect(await BondModel.count()).toBe(0);
  });

  it('rejects malformed JSON with 400', async () => {
    const response = await request(app.getHttpServer())
      .post('/bonds')
      .set('Content-Type', 'application/json')
      .send('{"name": ')
      .expect(400);

    expect(response.body).toMatchObject({ errors: [] });
  });
});
