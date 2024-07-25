import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { compare } from 'bcrypt';
import { hash } from 'src/lib/bcrypt';
import { AuthTokensEntity } from '../auth/auth.entity';
import { PrismaService } from '../prisma/prisma.service';
import { AdminLoginDto, CreateAdminDto } from './admins.dto';

@Injectable()
export class AdminsService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(dto: AdminLoginDto) {
    const admin = await this.prismaService.admin.findUnique({
      where: {
        email: dto.email,
      },
    });

    if (!admin) throw new BadRequestException('Invalid email address');

    if (!(await compare(dto.password, admin.password)))
      throw new BadRequestException('Invalid email or password');

    // Omit sensitive info
    delete admin.password;

    return {
      admin,
      ...(await this.generateAuthTokens(admin.id, admin.role)),
    };
  }

  async refreshToken(token: string): Promise<AuthTokensEntity> {
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.getOrThrow('JWT_REFRESH_TOKEN_SECRET'),
      });
      if (
        payload.role !== Role.ADMIN &&
        payload.role !== Role.SUPERADMIN &&
        payload !== Role.MODERATOR
      )
        throw new BadRequestException('Invalid token');

      return this.generateAuthTokens(payload.id, payload.role);
    } catch (error) {
      throw new UnauthorizedException('Invalid/Expired refresh token');
    }
  }

  async getAdmins() {
    return this.prismaService.admin.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAdminById(id: string) {
    return this.prismaService.admin.findUnique({ where: { id } });
  }

  async createAdmin(dto: CreateAdminDto) {
    const emailExists = await this.prismaService.admin.findUnique({
      where: { email: dto.email },
    });
    if (emailExists)
      throw new BadRequestException(
        'An admin account already exists under this email',
      );
    dto.password = await hash(dto.password);

    await this.prismaService.admin.create({ data: dto });

    return {
      message: 'Admin created successfully',
    };
  }

  async deleteAdmin(id: string) {
    const admin = await this.prismaService.admin.findUnique({
      where: { id },
    });
    if (!admin) throw new NotFoundException('Admin not found');

    if (admin.role === Role.SUPERADMIN) {
      const superadmins = await this.prismaService.admin.count({
        where: { role: Role.SUPERADMIN },
      });
      if (superadmins === 1)
        throw new BadRequestException('Cannot delete last superadmin');
    }

    await this.prismaService.admin.delete({ where: { id } });
  }

  private async generateAuthTokens(
    id: string,
    role: Role,
  ): Promise<AuthTokensEntity> {
    return {
      accessToken: await this.jwtService.signAsync(
        { id, role },
        {
          expiresIn: this.configService.getOrThrow('JWT_AUTH_TOKEN_EXPIRATION'),
        },
      ),
      refreshToken: await this.jwtService.signAsync(
        { id, role },
        {
          secret: this.configService.getOrThrow('JWT_REFRESH_TOKEN_SECRET'),
          expiresIn: this.configService.getOrThrow(
            'JWT_REFRESH_TOKEN_EXPIRATION',
          ),
        },
      ),
    };
  }
}
