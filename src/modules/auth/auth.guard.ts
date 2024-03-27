import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient } from '@prisma/client';
import { Request } from 'express';
import constants from 'src/utils/constants';

const prisma = new PrismaClient();

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const token = this.extractTokenFromRequest(request);
    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);

      const user = await prisma.user.findUniqueOrThrow({
        where: { id: payload.id },
        select: { id: true, materialPoints: true },
      });

      request['user'] = user;
    } catch {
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
export class RoleGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (request.user?.role !== '')
      throw new UnauthorizedException(
        'You do not have access to perform this action',
      );

    return true;
  }
}

@Injectable()
export class AccessRestrictionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  private async inTouringMode(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (
      new Date().getFullYear() - user.createdAt.getFullYear() >
      constants.DAYS_IN_TOURING_MODE
    )
      return false;

    return true;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const notAccessRestricted = this.reflector.get<undefined | boolean>(
      'notAccessRestricted',
      context.getHandler(),
    );

    if (notAccessRestricted) return true;

    const { user }: Request = context.switchToHttp().getRequest();
    if (!user) return true;

    // If user is not in touring mode and user material point is less than minimum material points required, prevent access.
    if (
      !(await this.inTouringMode(user.id)) &&
      user.materialPoints.total <
        constants.MIN_MATERIAL_POINTS_TO_ACCESS_FULL_FEATURES
    )
      throw new UnauthorizedException(
        'You do not have enough material points to access this resource',
      );

    return true;
  }
}
