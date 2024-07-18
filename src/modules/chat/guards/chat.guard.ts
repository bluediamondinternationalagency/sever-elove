import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient, Role, UserMaterialPoint } from '@prisma/client';
import { Socket } from 'socket.io/dist/socket';
import { UserMaterialPointBreakdown } from 'src/modules/material_points/material_points.service';
import constants from 'src/utils/constants';
import { inTouringMode } from 'src/utils/misc';

const prisma = new PrismaClient();

@Injectable()
export class WsGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client = context.switchToWs().getClient<Socket>();
    const token = this.extractTokenFromClient(client);
    if (!token) {
      client.to(client.id).emit('error', 'No token provided');
      client.disconnect();
    }
    try {
      const payload = await this.jwtService.verifyAsync(token);

      if (payload.role && payload.role !== Role.USER) {
        client.to(client.id).emit('error', 'Only users can chat');
        client.disconnect();
      }

      const user = await prisma.user.findUniqueOrThrow({
        where: { id: payload.id },
        select: { id: true, createdAt: true, materialPoints: true },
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
        !(await inTouringMode(user.createdAt)) &&
        materialPointsFromCompletingProfile <
          constants.MIN_MATERIAL_POINTS_TO_ACCESS_FULL_FEATURES
      ) {
        client
          .to(client.id)
          .emit(
            'error',
            `You are no longer in touring mode and need to complete your basic and advanced profiles to at least ${constants.MIN_MATERIAL_POINTS_TO_ACCESS_FULL_FEATURES}% each to continue chatting`,
          );
        client.disconnect();
      }
      client.user = user;
    } catch {
      client.to(client.id).emit('error', 'Malformed or expired token provided');
    }

    return true;
  }

  private extractTokenFromClient(client: Socket): string | undefined {
    // Extract token from client instance
    const bearerToken =
      client.handshake.auth.token || client.handshake.headers.authorization;
    const [type, token] = bearerToken?.split(' ') ?? [];

    return type === 'Bearer' ? token : undefined;
  }
}
