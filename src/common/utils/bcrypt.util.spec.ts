import { BcryptUtil } from './bcrypt.util';

describe('BcryptUtil', () => {
  describe('hash', () => {
    it('should hash password successfully', async () => {
      const password = 'testpassword123';
      const hash = await BcryptUtil.hash(password);

      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(0);
    });

    it('should produce different hashes for same password', async () => {
      const password = 'testpassword123';
      const hash1 = await BcryptUtil.hash(password);
      const hash2 = await BcryptUtil.hash(password);

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('compare', () => {
    it('should return true for matching password', async () => {
      const password = 'testpassword123';
      const hash = await BcryptUtil.hash(password);
      const result = await BcryptUtil.compare(password, hash);

      expect(result).toBe(true);
    });

    it('should return false for non-matching password', async () => {
      const password = 'testpassword123';
      const wrongPassword = 'wrongpassword';
      const hash = await BcryptUtil.hash(password);
      const result = await BcryptUtil.compare(wrongPassword, hash);

      expect(result).toBe(false);
    });
  });
});
