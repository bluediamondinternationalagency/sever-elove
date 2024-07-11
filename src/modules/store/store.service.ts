import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { FinancesService } from '../finances/finances.service';
import { GestureType, GesturesService } from '../gestures/gestures.service';
import {
  NotificationType,
  NotificationsService,
} from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import {
  DEFAULT_POPULAR_ROSE_PACK,
  PurchaseRosesDto,
  RosePacks,
} from './store.dto';

@Injectable()
export class StoreService {
  private readonly redisKeyPrefix = 'TRANSACTION_CLAIMED';

  constructor(
    private readonly gesturesService: GesturesService,
    private readonly redisService: RedisService,
    private readonly notificationsService: NotificationsService,
    private readonly financesService: FinancesService,
    private readonly prismaService: PrismaService,
  ) {}

  async getRosePacks() {
    const popularPack = (
      await this.prismaService.gesturePurchase.groupBy({
        by: ['amount'],
        _count: {
          amount: true,
        },
        orderBy: {
          _count: {
            amount: 'desc',
          },
        },
        take: 1,
      })
    )[0];

    return {
      packs: RosePacks.map((pack) => ({
        ...pack,
        popular: popularPack
          ? pack.numOfRoses === popularPack.amount
          : pack.numOfRoses === DEFAULT_POPULAR_ROSE_PACK,
      })),
    };
  }

  async purchaseRoses({ userId, pack, transactionId }: PurchaseRosesDto) {
    // Ensure that transaction has not been previously claimed
    if (
      await this.redisService.checkExists(
        `${this.redisKeyPrefix}:${transactionId}`,
      )
    ) {
      throw new BadRequestException('Transaction already claimed');
    }

    const price = RosePacks.find((p) => p.numOfRoses === pack).price;

    // Verify transaction
    await this.financesService.verifyTransaction({
      transactionId,
      amount: price,
    });

    await this.redisService.save(`${this.redisKeyPrefix}:${transactionId}`, '');

    try {
      await this.gesturesService.increaseUserRoses(userId, pack);
    } catch (err) {
      await this.redisService.delete(`${this.redisKeyPrefix}:${transactionId}`);
      throw new InternalServerErrorException(
        "Failed to update user's gestures at this time. Please try again later.",
      );
    }

    await this.prismaService.gesturePurchase.create({
      data: {
        userId,
        price,
        amount: pack,
        gesture: GestureType.ROSE,
      },
    });

    await this.notificationsService.sendNotification({
      recipientId: userId,
      title: `You've purchased ${pack} roses!`,
      body: `You've purchased a pack of ${pack} roses!`,
      type: NotificationType.PURCHASED_ROSE,
      data: {
        pack,
      },
    });

    return {
      message: `Pack of ${pack} rose${pack > 1 ? 's' : ''} purchased successfully`,
    };
  }
}
