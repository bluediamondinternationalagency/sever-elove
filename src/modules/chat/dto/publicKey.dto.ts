import { z } from 'zod';

export type RequestPublicKeyDto = z.infer<
  typeof requestPublicKeyValidationSchema
>;
export const requestPublicKeyValidationSchema = z.object({
  recipientId: z.string({
    invalid_type_error: 'Invalid recipient ID',
    required_error: 'Recipient ID is required',
  }),
});

export type SendPublicKeyDto = z.infer<typeof sendPublicKeyValidationSchema>;
export const sendPublicKeyValidationSchema = z.object({
  recipientId: z.string({
    invalid_type_error: 'Invalid recipient ID',
    required_error: 'Recipient ID is required',
  }),
  publicKey: z.string({
    invalid_type_error: 'Invalid public key',
    required_error: 'Public key is required',
  }),
});
