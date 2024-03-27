import { User, UserMaterialPoint } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: Pick<
        User & { materialPoints: UserMaterialPoint },
        'id' | 'materialPoints'
      >;
    }
  }
}
