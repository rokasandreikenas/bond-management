import {
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  literal,
} from 'sequelize';
import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'coupons', underscored: true, timestamps: false })
export class CouponModel extends Model<
  InferAttributes<CouponModel>,
  InferCreationAttributes<CouponModel>
> {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    defaultValue: literal('uuidv7()'),
  })
  id!: CreationOptional<string>;

  @Column({ type: DataType.UUID, allowNull: false })
  bondId!: CreationOptional<string>;

  @Column({ type: DataType.INTEGER, allowNull: false })
  no!: number;

  @Column({ type: DataType.DATE, allowNull: false })
  payAt!: Date;

  @Column({ type: DataType.DECIMAL(20, 2), allowNull: false })
  totalPayment!: string;
}
