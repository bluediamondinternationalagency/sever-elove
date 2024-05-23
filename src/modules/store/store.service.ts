import { Injectable } from '@nestjs/common';

@Injectable()
export class StoreService {
  // TODO: Implement purchasing roses when amount is agreed upon
  // {"status":"success","message":"Transaction fetched successfully","data":{"id":5216826,"tx_ref":"e2deec37-6827-4b97-8560-1e71c6ce61a9","flw_ref":"N/A","device_fingerprint":"c5faf3c5fbd94e4174d2842674e43cf9","amount":100,"currency":"NGN","charged_amount":100,"app_fee":1.4,"merchant_fee":0,"processor_response":"Sorry, we could not connect to your bank","auth_model":"PIN","ip":"52.209.154.143","narration":"CARD Transaction ","status":"failed","payment_type":"card","created_at":"2024-05-17T12:57:09.000Z","account_id":2484796,"card":{"first_6digits":"506124","last_4digits":"6253","issuer":" DEBIT","country":"NIGERIA NG","type":"MAESTRO","expiry":"02/26"},"meta":{"__CheckoutInitAddress":"http://localhost:5173/"},"amount_settled":0,"customer":{"id":2412149,"name":"Aaliyah Junaid","phone_number":"09054253327","email":"junaidaaliyah260@gmail.com","created_at":"2024-05-17T12:48:34.000Z"}}}
}
