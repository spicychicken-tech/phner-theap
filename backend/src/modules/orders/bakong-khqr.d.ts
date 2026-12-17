declare module "bakong-khqr" {
  export const khqrData: { currency: { usd: number } };
  export class IndividualInfo {
    constructor(
      account: string,
      name: string,
      city: string,
      options: {
        currency: number;
        amount?: number;
        billNumber?: string;
        expirationTimestamp?: number;
        accountInformation?: string;
        acquiringBank?: string;
      }
    );
  }
  export class BakongKHQR {
    static verify(payload: string): { isValid: boolean };
    static decode(payload: string): {
      data: null | {
        merchantType: string;
        bakongAccountID: string;
        merchantName: string;
        merchantCity: string;
        transactionCurrency: string;
        pointofInitiationMethod: string;
        accountInformation?: string;
        acquiringBank?: string;
      };
    };
    generateIndividual(info: IndividualInfo): {
      status: { code: number };
      data: { qr: string; md5: string } | null;
    };
  }
}
