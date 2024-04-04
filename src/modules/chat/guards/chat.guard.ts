import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { PrismaClient } from '@prisma/client';
import { IncomingHttpHeaders } from 'http';
import { Socket } from 'socket.io';
import constants from 'src/utils/constants';

const prisma = new PrismaClient();

@Injectable()
export class WsGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client = context.switchToWs().getClient<Socket>();
    const token = this.extractTokenFromHeaders(client.handshake.headers);
    if (!token) {
      throw new WsException('No token provided');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);

      const user = await prisma.user.findUniqueOrThrow({
        where: { id: payload.id },
        select: { id: true, materialPoints: true },
      });

      // If user is not in touring mode and user material point is less than minimum material points required, prevent access.
      if (
        !(await this.inTouringMode(user.id)) &&
        user.materialPoints.total <
          constants.MIN_MATERIAL_POINTS_TO_ACCESS_FULL_FEATURES
      )
        throw new WsException(
          'You do not have enough material points to access this resource',
        );

      client.user = user;
    } catch {
      throw new WsException('Malformed or expired token provided');
    }

    return true;
  }

  private extractTokenFromHeaders(
    headers: IncomingHttpHeaders,
  ): string | undefined {
    // Extract token from Authorization header
    const [type, token] = headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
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
}
