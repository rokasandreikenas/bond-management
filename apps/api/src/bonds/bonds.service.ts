import type {
  BondListQuery,
  BondListResponse,
  BondWithCouponsDto,
  CreateBond,
} from '@bond/contract';
import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, UniqueConstraintError, type WhereOptions } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { toBondDto, toCouponDto } from './bond.mapper.js';
import { BondModel } from './bond.model.js';
import { CouponModel } from './coupon.model.js';

const TICKER_CONSTRAINT = 'bonds_ticker_key';

const escapeLike = (value: string) => value.replace(/[\\%_]/g, '\\$&');

const isTickerConflict = (error: unknown) =>
  error instanceof UniqueConstraintError &&
  (error.original as { constraint?: string }).constraint === TICKER_CONSTRAINT;

@Injectable()
export class BondsService {
  constructor(
    @InjectModel(BondModel) private readonly bonds: typeof BondModel,
    @InjectModel(CouponModel) private readonly coupons: typeof CouponModel,
    private readonly sequelize: Sequelize,
  ) {}

  async create({
    coupons = [],
    ...input
  }: CreateBond): Promise<BondWithCouponsDto> {
    try {
      const { bond, rows } = await this.sequelize.transaction(
        async (transaction) => {
          const bond = await this.bonds.create(
            {
              ...input,
              ticker: input.ticker ?? null,
              issuedAt: new Date(input.issuedAt),
              matureAt: new Date(input.matureAt),
            },
            { transaction },
          );
          const rows = await this.coupons.bulkCreate(
            coupons.map((coupon) => ({
              bondId: bond.id,
              no: coupon.no,
              payAt: new Date(coupon.payAt),
              totalPayment: coupon.totalPayment,
            })),
            { transaction, returning: true },
          );
          return { bond, rows };
        },
      );
      return { ...toBondDto(bond, new Date()), coupons: rows.map(toCouponDto) };
    } catch (error) {
      if (isTickerConflict(error)) {
        throw new ConflictException({
          message: 'Ticker is already taken',
          errors: [
            {
              path: 'ticker',
              rule: 'unique',
              message: 'Ticker is already taken',
            },
          ],
        });
      }
      throw error;
    }
  }

  async list({
    page,
    size,
    name,
    status,
    sort,
    order,
  }: BondListQuery): Promise<BondListResponse> {
    const now = new Date();
    const where: WhereOptions<BondModel> = {};

    if (name) {
      where.name = { [Op.iLike]: `%${escapeLike(name)}%` };
    }
    const statuses = new Set(status);
    if (statuses.size === 1) {
      where.matureAt = statuses.has('live')
        ? { [Op.gt]: now }
        : { [Op.lte]: now };
    }

    const { rows, count } = await this.bonds.findAndCountAll({
      where,
      order: [
        [sort, order],
        ['id', order],
      ],
      limit: size,
      offset: (page - 1) * size,
    });

    return {
      items: rows.map((bond) => toBondDto(bond, now)),
      total: count,
      page,
      size,
    };
  }
}
