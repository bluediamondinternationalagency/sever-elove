import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendGestureDto } from './gestures.dto';

export enum GestureType {
  ROSE = 'rose',
  WAVE = 'wave',
  HEART = 'heart',
}

@Injectable()
export class GesturesService {
  constructor(private readonly prismaService: PrismaService) {}

  async sendGesture(userId: string, dto: SendGestureDto) {
    const [recipientCount, senderCount] = await Promise.all([
      this.prismaService.user.count({
        where: {
          id: dto.recipientId,
        },
      }),
      this.prismaService.user.count({
        where: {
          id: userId,
        },
      }),
    ]);

    if (recipientCount === 0)
      throw new NotFoundException('Recipient not found');
    if (senderCount === 0) throw new NotFoundException('Sender not found');

    let userGestureOverview = await this.prismaService.userGesture.findUnique({
      where: { userId },
    });
    if (!userGestureOverview) {
      userGestureOverview = await this.prismaService.userGesture.create({
        data: {
          userId,
          breakdown: {
            [GestureType.HEART]: 10,
            [GestureType.WAVE]: 5,
            [GestureType.ROSE]: 5,
          },
          total: 20,
        },
      });
    }

    if (userGestureOverview.total === 0)
      throw new BadRequestException('Insufficient gestures left');
    if (userGestureOverview.breakdown[dto.type] === 0)
      throw new BadRequestException(
        `Insufficient ${dto.type.toLowerCase()}s left`,
      );

    switch (dto.type) {
      case GestureType.ROSE: {
        // If both parties have matched previously, do nothing
        const match = await this.prismaService.match.findFirst({
          where: {
            OR: [
              {
                initiatorId: userId,
                matchId: dto.recipientId,
              },
              {
                initiatorId: dto.recipientId,
                matchId: userId,
              },
            ],
          },
        });

        if (!match) {
          // If receiver had previously sent a match request, initiate a match. Else, send a match request to receiver.
          let matchRequest = await this.prismaService.matchRequest.findFirst({
            where: {
              requesterId: dto.recipientId,
              requesteeId: userId,
            },
            select: {
              id: true,
            },
          });

          if (matchRequest) {
            await this.prismaService.$transaction([
              // Delete match request
              this.prismaService.matchRequest.delete({
                where: { id: matchRequest.id },
              }),
              // Initiate a match
              this.prismaService.match.create({
                data: {
                  initiatorId: dto.recipientId,
                  matchId: userId,
                },
              }),
            ]);
          } else {
            // If user has sent match request already, do nothing
            matchRequest = await this.prismaService.matchRequest.findFirst({
              where: {
                requesterId: userId,
                requesteeId: dto.recipientId,
              },
              select: {
                id: true,
              },
            });

            if (!matchRequest) {
              await this.prismaService.matchRequest.create({
                data: {
                  requesterId: userId,
                  requesteeId: dto.recipientId,
                },
              });
            }
          }
        }

        // TODO: Send notifications to each party
        break;
      }

      case GestureType.WAVE: {
        // TODO: Send notifications to each party
        break;
      }

      case GestureType.HEART:
        // If both parties have matched previously, do nothing
        const match = await this.prismaService.match.findFirst({
          where: {
            OR: [
              {
                initiatorId: userId,
                matchId: dto.recipientId,
              },
              {
                initiatorId: dto.recipientId,
                matchId: userId,
              },
            ],
          },
        });

        if (!match) {
          // Initiate a match. If there's a pending match request between both parties, delete match request first.
          const matchRequest = await this.prismaService.matchRequest.findFirst({
            where: {
              OR: [
                {
                  requesterId: userId,
                  requesteeId: dto.recipientId,
                },
                {
                  requesterId: dto.recipientId,
                  requesteeId: userId,
                },
              ],
            },
            select: {
              id: true,
            },
          });

          if (matchRequest) {
            // Delete match request
            await this.prismaService.matchRequest.delete({
              where: { id: matchRequest.id },
            });
          }

          // Initiate a match
          await this.prismaService.match.create({
            data: {
              initiatorId: userId,
              matchId: dto.recipientId,
            },
          });

          // TODO: Send notifications to each party
          break;
        }

        // Update user gesture count
        userGestureOverview.breakdown[dto.type] -= 1;

        await this.prismaService.userGesture.update({
          where: { userId },
          data: {
            breakdown: userGestureOverview.breakdown,
            total: {
              decrement: 1,
            },
          },
        });

        return {
          message: `Successfully sent ${dto.type.toLowerCase()}`,
        };
    }
  }
}
