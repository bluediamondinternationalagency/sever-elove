import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const BypassAuth = () => SetMetadata('bypassAuth', true);

export const AllowedRoles = (...roles: Role[]) =>
  SetMetadata('allowedRoles', roles);

export const AllowAllRoles = () =>
  SetMetadata('allowedRoles', Object.values(Role));
