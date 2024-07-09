import { Admin, User, UserMaterialPoint } from '@prisma/client';
import 'socket.io';

declare global {
  namespace Express {
    interface Request {
      user?:
        | (Pick<
            User & {
              materialPoints: UserMaterialPoint;
            },
            'id' | 'materialPoints'
          > & {
            role: Role.USER;
          })
        | Admin;
    }
  }
}

declare module 'socket.io' {
  interface Socket {
    user?: Pick<
      User & { materialPoints: UserMaterialPoint },
      'id' | 'materialPoints'
    >;
  }
}

declare module 'flutterwave-node-v3';
