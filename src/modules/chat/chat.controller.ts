import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { Message } from './schema/message.schema';

@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('/messages/:matchId')
  @ApiOperation({ summary: 'Get messages by match id' })
  @ApiOkResponse({ type: [Message] })
  getMessagesByMatch(@Param('matchId') matchId: string) {
    return this.chatService.getMessagesByMatch(matchId);
  }
}
