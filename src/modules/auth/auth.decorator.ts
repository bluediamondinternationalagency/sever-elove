import { SetMetadata } from '@nestjs/common';

export const NotAccessRestricted = () =>
  SetMetadata('notAccessRestricted', true);

export const BypassAuth = () => SetMetadata('bypassAuth', true);
