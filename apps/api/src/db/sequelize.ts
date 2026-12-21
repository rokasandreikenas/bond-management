import type { SequelizeOptions } from 'sequelize-typescript';
import { BondModel } from '../bonds/bond.model.js';
import { CouponModel } from '../bonds/coupon.model.js';

export const sequelizeOptions = {
  dialect: 'postgres',
  models: [BondModel, CouponModel],
  logging: false,
} satisfies SequelizeOptions;
