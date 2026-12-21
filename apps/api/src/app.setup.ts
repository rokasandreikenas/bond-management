import type { NestExpressApplication } from '@nestjs/platform-express';

// 1200 coupons are ~100 kB of JSON, right at Express's default limit.
const JSON_BODY_LIMIT = '1mb';

export const setupApp = (app: NestExpressApplication) =>
  app.useBodyParser('json', { limit: JSON_BODY_LIMIT });
