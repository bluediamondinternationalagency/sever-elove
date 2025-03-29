import { BlobServiceClient } from '@azure/storage-blob';

// Create blob service client
const blobServiceClient = BlobServiceClient.fromConnectionString(
  process.env.AZURE_STORAGE_CONNECTION_STRING,
);

export default blobServiceClient;
