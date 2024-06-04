import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('feeds')
@Controller('feeds')
export class FeedsController {}
