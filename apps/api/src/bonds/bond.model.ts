import type { Currency, InterestInterval } from '@bond/contract';
import {
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
  literal,
} from 'sequelize';
import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { CouponModel } from './coupon.model.js';

@Table({
  tableName: 'bonds',
  underscored: true,
  timestamps: true,
  updatedAt: false,
})
export class BondModel extends Model<
  InferAttributes<BondModel>,
  InferCreationAttributes<BondModel>
> {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    defaultValue: literal('uuidv7()'),
  })
  id!: CreationOptional<string>;

  @Column({ type: DataType.STRING(256), allowNull: false })
  name!: string;

  @Column({ type: DataType.STRING(14) })
  ticker!: string | null;

  @Column({ type: DataType.CHAR(2), allowNull: false })
  countryCode!: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  currency!: Currency;

  @Column({ type: DataType.DECIMAL(20, 2), allowNull: false })
  nominalValue!: string;

  @Column({ type: DataType.BIGINT, allowNull: false })
  totalSupply!: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  interestInterval!: InterestInterval;

  @Column({ type: DataType.DECIMAL(7, 4), allowNull: false })
  interestRate!: string;

  @Column({ type: DataType.DATE, allowNull: false })
  issuedAt!: Date;

  @Column({ type: DataType.DATE, allowNull: false })
  matureAt!: Date;

  @Column({ type: DataType.STRING(128), allowNull: false })
  reference!: string;

  @Column({ type: DataType.DATE })
  createdAt!: CreationOptional<Date>;

  @HasMany(() => CouponModel, { foreignKey: 'bondId', onDelete: 'CASCADE' })
  coupons?: NonAttribute<CouponModel[]>;
}
