import { BuyerCreateSchema, CsvRowSchema } from '../schema';

describe('Buyer Validation Schemas', () => {
  describe('BuyerCreateSchema', () => {
    it('should validate a complete buyer object', () => {
      const validBuyer = {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: '2',
        purpose: 'Buy',
        budgetMin: 5000000,
        budgetMax: 7000000,
        timeline: '0-3m',
        source: 'Website',
        notes: 'Looking for ready property',
        tags: ['urgent', 'family'],
      };

      const result = BuyerCreateSchema.safeParse(validBuyer);
      expect(result.success).toBe(true);
    });

    it('should require BHK for Apartment property type', () => {
      const buyerWithoutBhk = {
        fullName: 'John Doe',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        purpose: 'Buy',
        timeline: '0-3m',
        source: 'Website',
      };

      const result = BuyerCreateSchema.safeParse(buyerWithoutBhk);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors.some(err => err.path.includes('bhk'))).toBe(true);
      }
    });

    it('should not require BHK for Plot property type', () => {
      const buyerWithPlot = {
        fullName: 'John Doe',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Plot',
        purpose: 'Buy',
        timeline: '0-3m',
        source: 'Website',
      };

      const result = BuyerCreateSchema.safeParse(buyerWithPlot);
      expect(result.success).toBe(true);
    });

    it('should validate budget constraints', () => {
      const buyerWithInvalidBudget = {
        fullName: 'John Doe',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Plot',
        purpose: 'Buy',
        budgetMin: 7000000,
        budgetMax: 5000000, // Max less than min
        timeline: '0-3m',
        source: 'Website',
      };

      const result = BuyerCreateSchema.safeParse(buyerWithInvalidBudget);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors.some(err => err.path.includes('budgetMax'))).toBe(true);
      }
    });

    it('should validate phone number format', () => {
      const invalidPhones = ['123', '12345678901234567890', 'abcdefghij'];

      invalidPhones.forEach(phone => {
        const buyer = {
          fullName: 'John Doe',
          phone,
          city: 'Chandigarh',
          propertyType: 'Plot',
          purpose: 'Buy',
          timeline: '0-3m',
          source: 'Website',
        };

        const result = BuyerCreateSchema.safeParse(buyer);
        expect(result.success).toBe(false);
      });
    });

    it('should accept valid phone numbers', () => {
      const validPhones = ['9876543210', '919876543210', '1234567890123'];

      validPhones.forEach(phone => {
        const buyer = {
          fullName: 'John Doe',
          phone,
          city: 'Chandigarh',
          propertyType: 'Plot',
          purpose: 'Buy',
          timeline: '0-3m',
          source: 'Website',
        };

        const result = BuyerCreateSchema.safeParse(buyer);
        expect(result.success).toBe(true);
      });
    });
  });

  describe('CsvRowSchema', () => {
    it('should validate a complete CSV row', () => {
      const validRow = {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: '2',
        purpose: 'Buy',
        budgetMin: '5000000',
        budgetMax: '7000000',
        timeline: '0-3m',
        source: 'Website',
        notes: 'Looking for ready property',
        tags: 'urgent,family',
        status: 'New',
      };

      const result = CsvRowSchema.safeParse(validRow);
      expect(result.success).toBe(true);
    });

    it('should handle empty optional fields', () => {
      const rowWithEmptyFields = {
        fullName: 'John Doe',
        email: '',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Plot',
        bhk: '',
        purpose: 'Buy',
        budgetMin: '',
        budgetMax: '',
        timeline: '0-3m',
        source: 'Website',
        notes: '',
        tags: '',
        status: 'New',
      };

      const result = CsvRowSchema.safeParse(rowWithEmptyFields);
      expect(result.success).toBe(true);
    });

    it('should enforce BHK requirement for residential properties', () => {
      const rowMissingBhk = {
        fullName: 'John Doe',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Villa',
        bhk: '',
        purpose: 'Buy',
        timeline: '0-3m',
        source: 'Website',
        status: 'New',
      };

      const result = CsvRowSchema.safeParse(rowMissingBhk);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors.some(err => err.path.includes('bhk'))).toBe(true);
      }

    });
  });
});