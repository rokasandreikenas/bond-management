import {
  col,
  DataTypes,
  fn,
  literal,
  Op,
  where,
  type QueryInterface,
  type Transaction,
  type WhereOptions,
} from 'sequelize';
import type { Migration } from 'sequelize-cli';

const addCheck = (
  queryInterface: QueryInterface,
  transaction: Transaction,
  table: string,
  field: string,
  condition: WhereOptions,
) =>
  queryInterface.addConstraint(table, {
    type: 'check',
    name: `${table}_${field}_check`,
    fields: [field],
    where: condition,
    transaction,
  });

export const up: Migration['up'] = async (queryInterface) => {
  await queryInterface.sequelize.transaction(async (transaction) => {
    const check = (table: string, field: string, condition: WhereOptions) =>
      addCheck(queryInterface, transaction, table, field, condition);

    await queryInterface.sequelize.query(
      'CREATE EXTENSION IF NOT EXISTS pg_trgm',
      {
        transaction,
      },
    );

    await queryInterface.createTable(
      'bonds',
      {
        id: {
          type: DataTypes.UUID,
          primaryKey: true,
          defaultValue: literal('uuidv7()'),
        },
        name: { type: DataTypes.STRING(256), allowNull: false },
        ticker: { type: DataTypes.STRING(14), unique: true },
        country_code: { type: DataTypes.CHAR(2), allowNull: false },
        currency: { type: DataTypes.TEXT, allowNull: false },
        nominal_value: { type: DataTypes.DECIMAL(20, 2), allowNull: false },
        total_supply: { type: DataTypes.BIGINT, allowNull: false },
        interest_interval: { type: DataTypes.TEXT, allowNull: false },
        interest_rate: { type: DataTypes.DECIMAL(7, 4), allowNull: false },
        issued_at: { type: DataTypes.DATE, allowNull: false },
        mature_at: { type: DataTypes.DATE, allowNull: false },
        reference: { type: DataTypes.STRING(128), allowNull: false },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: literal('now()'),
        },
      },
      { transaction },
    );

    await check('bonds', 'name', where(fn('btrim', col('name')), Op.ne, ''));
    await check('bonds', 'ticker', {
      ticker: { [Op.regexp]: '^[A-Z0-9]{1,14}$' },
    });
    await check('bonds', 'country_code', {
      country_code: { [Op.regexp]: '^[A-Z]{2}$' },
    });
    await check('bonds', 'currency', { currency: ['EUR', 'USD', 'GBP'] });
    await check('bonds', 'nominal_value', { nominal_value: { [Op.gt]: 0 } });
    await check('bonds', 'total_supply', { total_supply: { [Op.gt]: 0 } });
    await check('bonds', 'interest_interval', {
      interest_interval: ['annual', 'semiannual', 'quarterly', 'monthly'],
    });
    await check('bonds', 'interest_rate', {
      interest_rate: { [Op.gt]: 0, [Op.lte]: 100 },
    });
    await queryInterface.addConstraint('bonds', {
      type: 'check',
      name: 'bonds_issued_before_mature',
      fields: ['issued_at'],
      where: { issued_at: { [Op.lt]: col('mature_at') } },
      transaction,
    });

    await queryInterface.createTable(
      'coupons',
      {
        id: {
          type: DataTypes.UUID,
          primaryKey: true,
          defaultValue: literal('uuidv7()'),
        },
        bond_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: { model: 'bonds', key: 'id' },
          onDelete: 'CASCADE',
        },
        no: { type: DataTypes.INTEGER, allowNull: false },
        pay_at: { type: DataTypes.DATE, allowNull: false },
        total_payment: { type: DataTypes.DECIMAL(20, 2), allowNull: false },
      },
      { transaction },
    );

    await check('coupons', 'no', { no: { [Op.gt]: 0 } });
    await check('coupons', 'total_payment', { total_payment: { [Op.gt]: 0 } });
    await queryInterface.addConstraint('coupons', {
      type: 'unique',
      name: 'coupons_bond_id_no_key',
      fields: ['bond_id', 'no'],
      transaction,
    });

    await queryInterface.addIndex('bonds', {
      name: 'bonds_name_trgm_idx',
      fields: ['name'],
      using: 'GIN',
      operator: 'gin_trgm_ops',
      transaction,
    });
    await queryInterface.addIndex('bonds', {
      name: 'bonds_issued_at_idx',
      fields: ['issued_at', 'id'],
      transaction,
    });
    await queryInterface.addIndex('bonds', {
      name: 'bonds_nominal_value_idx',
      fields: ['nominal_value', 'id'],
      transaction,
    });
    await queryInterface.addIndex('bonds', {
      name: 'bonds_mature_at_idx',
      fields: ['mature_at'],
      transaction,
    });
  });
};

export const down: Migration['down'] = async (queryInterface) => {
  await queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable('coupons', { transaction });
    await queryInterface.dropTable('bonds', { transaction });
  });
};
