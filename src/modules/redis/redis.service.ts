import { Inject, Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService {
  constructor(@Inject('REDIS_PROVIDER') private readonly redisClient: Redis) {}
  /**
   * Saves OTP for the given phone number in redis with an expiration time of 10 minutes.
   *
   * @param {string} phoneNumber - the phone number to add OTP for
   * @param {string} otp - the OTP to be added
   * @return {Promise<void>} a Promise that resolves when the OTP is added
   */
  async addOTP(phoneNumber: string, otp: string): Promise<void> {
    const key = `${phoneNumber}:${otp}`;
    const ttl = 600; // 10 minutes in seconds
    await this.redisClient.setex(key, ttl, otp);
  }

  /**
   * Checks the OTP for the given phone number.
   *
   * @param {string} phoneNumber - the phone number to check OTP for
   * @param {string} otp - the OTP to check
   * @return {Promise<boolean>} true if the OTP is valid, false otherwise
   */
  async checkOTP(phoneNumber: string, otp: string): Promise<boolean> {
    const key = `${phoneNumber}:${otp}`;
    const storedOTP = await this.redisClient.get(key);
    return storedOTP !== null;
  }

  /**
   * Deletes the OTP associated with the given phone number.
   *
   * @param {string} phoneNumber - the phone number associated with the OTP
   * @param {string} otp - the OTP to be deleted
   * @return {Promise<void>} a Promise that resolves when the OTP is successfully deleted
   */
  async deleteOTP(phoneNumber: string, otp: string): Promise<void> {
    const key = `${phoneNumber}:${otp}`;
    await this.redisClient.del(key);
  }
}
