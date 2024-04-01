export interface MessageBase {
  received: boolean;
  viewed: boolean;
  senderId: string;
  recipientId: string;
  timestamp: Date;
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
