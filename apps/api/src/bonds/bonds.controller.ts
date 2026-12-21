import {
  type BondListQuery,
  type BondListResponse,
  bondListQuerySchema,
  type BondWithCouponsDto,
  type CreateBond,
  createBondSchema,
} from '@bond/contract';
import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { BondsService } from './bonds.service.js';

@Controller('bonds')
export class BondsController {
  constructor(private readonly bonds: BondsService) {}

  @Post()
  create(
    @Body({ schema: createBondSchema }) input: CreateBond,
  ): Promise<BondWithCouponsDto> {
    return this.bonds.create(input);
  }

  @Get()
  list(
    @Query({ schema: bondListQuerySchema }) query: BondListQuery,
  ): Promise<BondListResponse> {
    return this.bonds.list(query);
  }
}
