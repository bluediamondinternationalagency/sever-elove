import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';
import { Message } from './message.schema';

@Schema()
export class Chat extends Document {
  @Prop({ type: String, required: true, unique: true })
  matchId: string;

  @Prop({ type: [String], required: true })
  participants: string[];

  @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Message' }] })
  messages: Message[];
}

export const ChatSchema = SchemaFactory.createForClass(Chat);
