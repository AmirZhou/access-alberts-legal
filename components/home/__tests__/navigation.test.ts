import { isValidRoute } from '../navigation';

describe('Navigation utilities', () => {
  describe('isValidRoute', () => {
    it('should return true for valid routes', () => {
      expect(isValidRoute('/legal-aid')).toBe(true);
      expect(isValidRoute('/(tabs)/home')).toBe(true);
      expect(isValidRoute('/family-law-resources')).toBe(true);
    });

    it('should return false for invalid routes', () => {
      expect(isValidRoute('')).toBe(false);
      expect(isValidRoute('invalid-route')).toBe(false);
      expect(isValidRoute('/route<with>invalid')).toBe(false);
      expect(isValidRoute(null as any)).toBe(false);
      expect(isValidRoute(undefined as any)).toBe(false);
    });
  });
});