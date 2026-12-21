import { toFieldErrors } from '@bond/contract';
import {
  StandardSchemaValidationPipe,
  UnprocessableEntityException,
} from '@nestjs/common';

export const validationPipe = new StandardSchemaValidationPipe({
  exceptionFactory: (issues) =>
    new UnprocessableEntityException({
      message: 'Validation failed',
      errors: toFieldErrors(issues),
    }),
});
