import { z } from 'zod';

const VALID_CATEGORIES = ['INFRASTRUCTURE', 'UTILITIES', 'SANITATION', 'PUBLIC_SAFETY', 'HUMAN_SERVICES', 'ENVIRONMENT', 'TRANSPORTATION', 'GOVERNMENT_SERVICES', 'EMERGENCY', 'OTHER'];

// Create report validation
export const createReportSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(255, 'Title must be less than 255 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters').max(5000, 'Description must be less than 5000 characters'),
  category: z.enum(VALID_CATEGORIES).refine(
    (cat) => cat.trim() !== '',
    'Category cannot be empty'
  ),
  photos: z.string().optional().nullable(),
});

// Update report validation
export const updateReportSchema = z.object({
  title: z.string().min(3).max(255).optional(),
  description: z.string().min(5).max(5000).optional(),
  category: z.enum(VALID_CATEGORIES).refine(
    (cat) => cat.trim() !== '',
    'Category cannot be empty'
  ).optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'RESOLVED']).optional(),
  photo: z.string().optional().nullable(),
}).refine(
  (data) => Object.keys(data).length > 0,
  'At least one field must be updated'
);

// Update report status validation
export const updateReportStatusSchema = z.object({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'RESOLVED']),
});

// Add comment validation
export const addCommentSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(5000, 'Message must be less than 5000 characters'),
});

// Query parameters validation
export const reportQuerySchema = z.object({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'RESOLVED']).optional(),
  category: z.enum(VALID_CATEGORIES).optional(),
  page: z.string().transform(Number).pipe(z.number().positive()).optional(),
  limit: z.string().transform(Number).pipe(z.number().positive()).optional(),
});

export const validateCreateReport = (data) => {
  return createReportSchema.safeParse(data);
};

export const validateUpdateReport = (data) => {
  return updateReportSchema.safeParse(data);
};

export const validateUpdateReportStatus = (data) => {
  return updateReportStatusSchema.safeParse(data);
};

export const validateAddComment = (data) => {
  return addCommentSchema.safeParse(data);
};

export const validateReportQuery = (data) => {
  return reportQuerySchema.safeParse(data);
};
