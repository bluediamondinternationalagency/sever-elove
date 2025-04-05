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
import { UserMaterialPointBreakdown } from 'src/modules/material_points/material_points.service';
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
          select: { id: true, suspended: true, materialPoints: true },
        });

        if (user.suspended) {
          throw new UnauthorizedException('This account has been suspended');
        }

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
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { user }: Request = context.switchToHttp().getRequest();
    if (!user) return false;

    if (user.role !== Role.USER) return true;

    const { createdAt } = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        createdAt: true,
      },
    });

    const userWithMaterialPoints = user as {
      materialPoints: UserMaterialPoint;
    };

    const materialPointsFromCompletingProfile =
      userWithMaterialPoints.materialPoints.total -
      (
        userWithMaterialPoints.materialPoints
          .breakdown as UserMaterialPointBreakdown
      ).reduce((a, b) => a + b.points, 0);

    // If user is not in touring mode and user material point is less than minimum material points required, prevent access.
    if (
      !(await inTouringMode(createdAt)) &&
      materialPointsFromCompletingProfile <
        constants.MIN_MATERIAL_POINTS_TO_ACCESS_FULL_FEATURES
    )
      throw new UnauthorizedException(
        `You are no longer in touring mode and need to complete your basic and advanced profiles to at least ${constants.MIN_MATERIAL_POINTS_TO_ACCESS_FULL_FEATURES}% each to access this resource`,
      );

    return true;
  }
}
