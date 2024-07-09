import { CallHandler, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { Observable, tap } from 'rxjs';
import constants from 'src/utils/constants';
import { ChallengesService } from './challenges.service';

@Injectable()
export class ChallengesInterceptor {
  constructor(private readonly challengesService: ChallengesService) {}
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      tap(async () => {
        const ctx = context.switchToHttp();
        const req = ctx.getRequest<Request>();

        const activeDailyChallenges =
          await this.challengesService.getActiveDailyChallenges();

        activeDailyChallenges.forEach((challenge) => {
          if (
            // Check if request path is the same as challenge action request path
            req.path ===
              `/${constants.APP_GLOBAL_PREFIX}/${challenge.action.split(' ')[1]}` &&
            // Check if request method is the same as challenge request method
            req.method === challenge.action.split(' ')[0]
          ) {
            this.challengesService.updateUserDailyChallengeStats(
              req.user.id,
              challenge.action,
            );
          }
        });
      }),
    );
  }
}
