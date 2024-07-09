import { HttpStatus, Injectable } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { ChallengesService } from './challenges.service';

@Injectable()
export class ChallengesMiddleware {
  constructor(private readonly challengesService: ChallengesService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    if (res.statusCode >= HttpStatus.BAD_REQUEST) next();

    const activeChallenges = await this.challengesService.getActiveChallenges();
    const isActiveChallenge = activeChallenges.find(
      (challenge) => challenge.action === req.path,
    );

    if (isActiveChallenge) {
      this.challengesService.updateUserChallenge(req.user.id, req.path);
    }

    next();
  }
}
