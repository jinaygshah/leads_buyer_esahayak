import { z } from 'zod';

// Enum definitions
export const CityEnum = z.enum(['Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other']);
export const PropertyTypeEnum = z.enum(['Apartment', 'Villa', 'Plot', 'Office', 'Retail']);
export const BhkEnum = z.enum(['1', '2', '3', '4', 'Studio']);
export const PurposeEnum = z.enum(['Buy', 'Rent']);
export const TimelineEnum = z.enum(['0-3m', '3-6m', '>6m', 'Exploring']);
export const SourceEnum = z.enum(['Website', 'Referral', 'Walk-in', 'Call', 'Other']);
export const StatusEnum = z.enum(['New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped']);

// Phone validation - 10-15 digits
const phoneRegex = /^\d{10,15}$/;

// Base buyer schema (without refinements)
const BuyerBaseSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(80, 'Name must not exceed 80 characters'),
  email: z.string().email('Invalid email format').optional().or(z.literal('')),
  phone: z.string().regex(phoneRegex, 'Phone must be 10-15 digits'),
  city: CityEnum,
  propertyType: PropertyTypeEnum,
  bhk: BhkEnum.optional(),
  purpose: PurposeEnum,
  budgetMin: z.coerce.number().int().positive().optional().or(z.literal('')),
  budgetMax: z.coerce.number().int().positive().optional().or(z.literal('')),
  timeline: TimelineEnum,
  source: SourceEnum,
  notes: z.string().max(1000, 'Notes must not exceed 1000 characters').optional(),
  tags: z.array(z.string()).optional().default([]),
});

// Buyer validation schema with refinements
export const BuyerCreateSchema = BuyerBaseSchema
  .refine((data) => {
    // BHK required for Apartment/Villa
    if (['Apartment', 'Villa'].includes(data.propertyType) && !data.bhk) {
      return false;
    }
    return true;
  }, {
    message: 'BHK is required for Apartment and Villa property types',
    path: ['bhk'],
  })
  .refine((data) => {
    // Budget validation
    if (data.budgetMin && data.budgetMax && data.budgetMax < data.budgetMin) {
      return false;
    }
    return true;
  }, {
    message: 'Maximum budget must be greater than or equal to minimum budget',
    path: ['budgetMax'],
  });

// Buyer update schema
export const BuyerUpdateSchema = BuyerBaseSchema.extend({
  id: z.string().uuid(),
  updatedAt: z.string(),
})
  .refine((data) => {
    if (['Apartment', 'Villa'].includes(data.propertyType) && !data.bhk) {
      return false;
    }
    return true;
  }, {
    message: 'BHK is required for Apartment and Villa property types',
    path: ['bhk'],
  })
  .refine((data) => {
    if (data.budgetMin && data.budgetMax && data.budgetMax < data.budgetMin) {
      return false;
    }
    return true;
  }, {
    message: 'Maximum budget must be greater than or equal to minimum budget',
    path: ['budgetMax'],
  });
  
// Search and filter schemas
export const BuyerFilterSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  search: z.string().optional(),
  city: CityEnum.optional(),
  propertyType: PropertyTypeEnum.optional(),
  status: StatusEnum.optional(),
  timeline: TimelineEnum.optional(),
  sortBy: z.enum(['updatedAt', 'createdAt', 'fullName']).default('updatedAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// CSV import schema
export const CsvRowSchema = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().regex(phoneRegex),
  city: CityEnum,
  propertyType: PropertyTypeEnum,
  bhk: BhkEnum.optional().or(z.literal('')),
  purpose: PurposeEnum,
  budgetMin: z.coerce.number().int().positive().optional().or(z.literal('')),
  budgetMax: z.coerce.number().int().positive().optional().or(z.literal('')),
  timeline: TimelineEnum,
  source: SourceEnum,
  notes: z.string().max(1000).optional().or(z.literal('')),
  tags: z.string().optional().or(z.literal('')), // comma-separated string
  status: StatusEnum.default('New'),
}).refine((data) => {
  if (['Apartment', 'Villa'].includes(data.propertyType) && !data.bhk) {
    return false;
  }
  return true;
}, {
  message: 'BHK is required for Apartment and Villa property types',
  path: ['bhk'],
}).refine((data) => {
  if (data.budgetMin && data.budgetMax && data.budgetMax < data.budgetMin) {
    return false;
  }
  return true;
}, {
  message: 'Maximum budget must be greater than or equal to minimum budget',
  path: ['budgetMax'],
});

// Type exports
export type BuyerCreateInput = z.infer<typeof BuyerCreateSchema>;
export type BuyerUpdateInput = z.infer<typeof BuyerUpdateSchema>;
export type BuyerFilter = z.infer<typeof BuyerFilterSchema>;
export type CsvRowInput = z.infer<typeof CsvRowSchema>;