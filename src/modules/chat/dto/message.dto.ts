import { z } from 'zod';

export interface MessageBase {
  recipientId: string;
}

export interface TextMessageContent {
  message: string;
}

export interface AudioMessageContent {
  url: string;
}

export interface VideoMessageContent {
  url: string;
  caption?: string;
}

export type TextMessageDto = MessageBase & {
  type: 'text';
  content: TextMessageContent;
};
export type AudioMessageDto = MessageBase & {
  type: 'audio';
  content: AudioMessageContent;
};
export type VideoMessageDto = MessageBase & {
  type: 'video';
  content: VideoMessageContent;
};

export type MessageDto = TextMessageDto | AudioMessageDto | VideoMessageDto;

export const messageDtoValidationSchema = z.object({
  recipientId: z.string({
    invalid_type_error: 'Invalid recipient ID',
    required_error: 'Recipient ID is required',
  }),
  type: z.literal('text').or(z.literal('audio')).or(z.literal('video')),
  content: z
    .object({ message: z.string() })
    .or(z.object({ url: z.string() }))
    .or(
      z.object(
        { url: z.string(), caption: z.string() },
        {
          required_error: 'Message content is required',
          invalid_type_error: 'Invalid content',
        },
      ),
    ),
});
