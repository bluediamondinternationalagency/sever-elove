import { SetMetadata } from '@nestjs/common';

export const NotAccessRestricted = () =>
  SetMetadata('notAccessRestricted', true);
