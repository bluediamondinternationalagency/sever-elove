import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { ChatService } from './chat.service';
import { Message } from './schema/message.schema';
import { Request } from 'express';

@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('/messages/:matchId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get messages by match id' })
  @ApiOkResponse({ type: [Message] })
  getMessagesByMatch(@Param('matchId') matchId: string, @Req() req: Request) {
    return this.chatService.getMessagesByMatch(matchId, req.user.id);
  }
}
