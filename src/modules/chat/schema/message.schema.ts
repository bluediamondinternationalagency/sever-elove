import { Prop, Schema, SchemaFactory, raw } from '@nestjs/mongoose';
import { Document } from 'mongoose';

type TextMessageContent = { message: string };
type AudioMessageContent = { url: string };
type VideoMessageContent = { url: string; caption?: string };

@Schema()
export class Message extends Document {
  @Prop({ required: true, default: false })
  received: boolean;

  @Prop({ required: true, default: false })
  viewed: boolean;

  @Prop({ required: true })
  senderId: string;

  @Prop({ required: true })
  recipientId: string;

  @Prop({ required: true })
  chatId: string;

  @Prop({ required: true })
  matchId: string;

  @Prop({ required: true })
  timestamp: number;

  @Prop({ required: true })
  type: 'text' | 'audio' | 'video';

  @Prop(
    raw({
      message: { type: String, required: false },
      url: { type: String, required: false },
      caption: { type: String, required: false },
    }),
  )
  content: TextMessageContent | AudioMessageContent | VideoMessageContent;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
