import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { flutterwave } from 'src/lib/flutterwave';
import { GesturesService } from '../gestures/gestures.service';
import {
  NotificationType,
  NotificationsService,
} from '../notifications/notifications.service';
import { RedisService } from '../redis/redis.service';
import { PurchaseRosesDto, RosePacks } from './store.dto';

@Injectable()
export class StoreService {
  private readonly redisKeyPrefix = 'TRANSACTION_CLAIMED';

  constructor(
    private readonly gesturesService: GesturesService,
    private readonly redisService: RedisService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getRosePacks() {
    return RosePacks;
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

    // Verify transaction
    const response = await flutterwave.Transaction.verify({
      id: transactionId,
    }).catch((err) => {
      console.error('Error verifying transaction:', err);
      throw new InternalServerErrorException(
        'Unable to verify transaction at this time. Please try again later.',
      );
    });

    if (response.data.status !== 'successful')
      throw new BadRequestException('Transaction was not successful');
    if (response.data.currency !== 'NGN')
      throw new BadRequestException('Invalid currency');
    if (
      response.data.amount !==
      RosePacks.find((p) => p.numOfRoses === pack).price
    )
      throw new BadRequestException('Invalid amount for specified pack');

    await this.redisService.save(`${this.redisKeyPrefix}:${transactionId}`, '');

    try {
      await this.gesturesService.increaseUserRoses(userId, pack);
    } catch (err) {
      await this.redisService.delete(`${this.redisKeyPrefix}:${transactionId}`);
      throw new InternalServerErrorException(
        "Failed to update user's gestures at this time. Please try again later.",
      );
    }

    await this.notificationsService.sendNotification({
      recipientId: userId,
      title: `You've purchased ${pack} roses!`,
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
