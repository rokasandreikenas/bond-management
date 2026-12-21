import { type CreateBondInput, generateSchedule } from '@bond/contract';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { Sequelize } from 'sequelize-typescript';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/app.setup.js';

export const createTestApp = async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({
    logger: false,
  });
  setupApp(app);
  return app.init();
};

export const resetDatabase = (app: NestExpressApplication) =>
  app.get(Sequelize).query('TRUNCATE bonds CASCADE');

const appendixASchedule = generateSchedule({
  issuedAt: '2026-09-01T00:00:00.000Z',
  matureAt: '2030-09-01T00:00:00.000Z',
  interestInterval: 'semiannual',
});

export const appendixA = (): CreateBondInput => ({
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
  coupons: appendixASchedule.map((coupon) => ({
    ...coupon,
    totalPayment: '18750.00',
  })),
});
