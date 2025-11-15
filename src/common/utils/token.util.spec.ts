import { TokenUtil } from './token.util';

describe('TokenUtil', () => {
  describe('generate', () => {
    it('should generate random token', () => {
      const token1 = TokenUtil.generate();
      const token2 = TokenUtil.generate();

      expect(token1).toBeDefined();
      expect(token2).toBeDefined();
      expect(token1).not.toBe(token2);
      expect(token1.length).toBe(64); // 32 bytes = 64 hex chars
    });

    it('should generate custom length token', () => {
      const token = TokenUtil.generate(16);

      expect(token.length).toBe(32); // 16 bytes = 32 hex chars
    });
  });

  describe('hash and verify', () => {
    it('should hash token correctly', () => {
      const token = TokenUtil.generate();
      const hash = TokenUtil.hash(token);

      expect(hash).toBeDefined();
      expect(hash).not.toBe(token);
      expect(hash.length).toBe(64); // SHA256 produces 64 hex chars
    });

    it('should verify token correctly', () => {
      const token = TokenUtil.generate();
      const hash = TokenUtil.hash(token);
      const verified = TokenUtil.verify(token, hash);

      expect(verified).toBe(true);
    });

    it('should fail verification for wrong token', () => {
      const token = TokenUtil.generate();
      const wrongToken = TokenUtil.generate();
      const hash = TokenUtil.hash(token);
      const verified = TokenUtil.verify(wrongToken, hash);

      expect(verified).toBe(false);
    });
  });
});
