import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient, Role, UserMaterialPoint } from '@prisma/client';
import { Request } from 'express';
import constants from 'src/utils/constants';
import { inTouringMode } from 'src/utils/misc';

type AuthTokensPayload = {
  id: string;
  role: Role;
};

const prisma = new PrismaClient();

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const bypassAuth = this.reflector.get<boolean>(
      'bypassAuth',
      context.getHandler(),
    );
    const allowedRoles = this.reflector.get<string[]>(
      'allowedRoles',
      context.getHandler(),
    );

    const token = this.extractTokenFromRequest(request);
    if (!token && !bypassAuth) {
      throw new UnauthorizedException('No token provided');
    }

    try {
      const payload: AuthTokensPayload =
        await this.jwtService.verifyAsync(token);

      if (!payload.role || payload.role === Role.USER) {
        const user = await prisma.user.findUniqueOrThrow({
          where: { id: payload.id },
          select: { id: true, materialPoints: true },
        });

        request['user'] = { ...user, role: Role.USER };
      } else {
        const admin = await prisma.admin.findUniqueOrThrow({
          where: { id: payload.id },
        });

        payload.role = admin.role;

        request['user'] = { ...admin, role: admin.role };
      }

      if (
        (!allowedRoles && payload.role !== Role.USER) ||
        (allowedRoles && !allowedRoles.includes(payload.role))
      ) {
        throw new ForbiddenException(
          'You do not have permission to access this resource',
        );
      }
    } catch (error: unknown) {
      if (error instanceof ForbiddenException) throw error;

      if (!bypassAuth)
        throw new UnauthorizedException('Malformed or expired token provided');
    }

    return true;
  }

  private extractTokenFromRequest(request: Request): string | undefined {
    // Extract token from Authorization header
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}

@Injectable()
export class AccessRestrictionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const notAccessRestricted = this.reflector.get<undefined | boolean>(
      'notAccessRestricted',
      context.getHandler(),
    );

    if (notAccessRestricted) return true;

    const { user }: Request = context.switchToHttp().getRequest();
    if (!user) return true;

    const { createdAt } = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        createdAt: true,
      },
    });

    if (user.role === Role.USER) return false;

    // If user is not in touring mode and user material point is less than minimum material points required, prevent access.
    if (
      !(await inTouringMode(createdAt)) &&
      (user as { materialPoints: UserMaterialPoint }).materialPoints.total <
        constants.MIN_MATERIAL_POINTS_TO_ACCESS_FULL_FEATURES
    )
      throw new UnauthorizedException(
        'You do not have enough material points to access this resource',
      );

    return true;
  }
}
