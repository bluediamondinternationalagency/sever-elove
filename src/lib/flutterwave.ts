import * as Flutterwave from 'flutterwave-node-v3';

const getFlutterwaveClient = (publicKey: string, secretKey: string) =>
  new Flutterwave(publicKey, secretKey);

export { getFlutterwaveClient };
