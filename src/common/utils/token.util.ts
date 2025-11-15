import { randomBytes } from 'crypto';

export class TokenUtil {
  static generate(length: number = 32): string {
    return randomBytes(length).toString('hex');
  }

  static hash(token: string): string {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  static verify(token: string, hash: string): boolean {
    const crypto = require('crypto');
    const computedHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');
    return computedHash === hash;
  }
}
