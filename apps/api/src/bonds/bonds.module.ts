import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BondModel } from './bond.model.js';
import { BondsController } from './bonds.controller.js';
import { BondsService } from './bonds.service.js';
import { CouponModel } from './coupon.model.js';

@Module({
  imports: [SequelizeModule.forFeature([BondModel, CouponModel])],
  controllers: [BondsController],
  providers: [BondsService],
})
export class BondsModule {}
