import { z } from "zod";
import { Role } from "../enums/user/UserRole.enum";
import { toZodEnum } from "@/lib/utils/enums";
import { AuditAction, AuditActionSchema } from "../enums/audit/AuditAction.enum";

// Success and error factories
export const successResultSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    error: z.undefined().optional(),
  });

export const errorResultSchema = z.object({
  success: z.literal(false),
  data: z.undefined().optional(),
  error: z.string(),
});

// Result
export const resultSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.union([successResultSchema(dataSchema), errorResultSchema]);

export type Result<T = any> =
  | { success: true; data: T; error?: undefined }
  | { success: false; data?: undefined; error: string };

export function makeSuccess<T>(data: T): Result<T> {
  return { success: true, data };
}

export function makeError(error: string): Result<never> {
  return { success: false, error };
}

export function makeSafeSuccess<T extends z.ZodTypeAny>(
  schema: T,
  data: z.infer<T>,
): Result<z.infer<T>> {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    return makeError(parsed.error.message);
  }
  return makeSuccess(parsed.data);
}

// Pagination
export const paginationParamsSchema = z.object({
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
  page: z.number().int().min(1).optional(),
});

export type PaginationParams = z.infer<typeof paginationParamsSchema>;

export const paginatedResultSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    totalCount: z.number().int().min(0),
    limit: z.number().int().min(1),
    offset: z.number().int().min(0),
    hasMore: z.boolean(),
    totalPages: z.number().int().min(0).optional(),
  });

export type PaginatedResult<T> = {
  items: T[];
  totalCount: number;
  limit: number;
  offset: number;
  hasMore: boolean;
  totalPages?: number;
};

// Sort Order
export const sortOrderSchema = z.enum(["asc", "desc"]).default("desc");
export type SortOrder = z.infer<typeof sortOrderSchema>;

// Search Params
export const searchParamsSchema = z.object({
  query: z.string().optional(),
  filters: z.record(z.any()).optional(),
  sort: z.string().optional(),
  order: sortOrderSchema.optional(),
});

export type SearchParams = z.infer<typeof searchParamsSchema>;

// Timestamps
export const timestampsSchema = z.object({
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable().optional(),
});

export type Timestamps = z.infer<typeof timestampsSchema>;

export const optionalTimestampsSchema = z.object({
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().nullable().optional(),
});

export type OptionalTimestamps = z.infer<typeof optionalTimestampsSchema>;

/**
 * Omits the following fields from a schema:
 * - id
 * - createdAt
 * - updatedAt
 * - deletedAt
 *
 * @example
 * const schema = z.object({
 *   id: z.string().uuid(),
 *   createdAt: z.date(),
 *   updatedAt: z.date(),
 *   deletedAt: z.date().nullable().optional(),
 * });
 *
 * const createOptionsSchema = schema.omit({...OmitSystemFields});
 */
export const OmitSystemFields = {
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
} as const;

/**
 * Adds an `id` field to a partial schema — commonly used for update DTOs.
 * @param schema - The schema to add the id field to
 * @returns The schema with the id field
 *
 * @example
 * const updateSchema = WithId(schema.partial());
 * // adds id: string().uuid() to the partial schema
 */
export const WithId = <T extends z.ZodRawShape>(schema: z.ZodObject<T>) =>
  z.object({ id: z.string().uuid() }).merge(schema.partial());

export const BaseEntitySchema = z
  .object({
    id: z.string().uuid(),
  })
  .merge(timestampsSchema);

// File Upload
export const fileUploadSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  size: z.number().int().min(1),
  url: z.string().url(),
});

export type FileUpload = z.infer<typeof fileUploadSchema>;

// Image Upload
export const imageUploadSchema = fileUploadSchema
  .extend({
    width: z.number().int().min(1).optional(),
    height: z.number().int().min(1).optional(),
    alt: z.string().optional(),
  })
  .refine((data) => data.mimeType.startsWith("image/"), {
    message: "File must be an image",
  });

export type ImageUpload = z.infer<typeof imageUploadSchema>;

export const BaseAuditSchema = BaseEntitySchema.extend({
  actionType: AuditActionSchema,
  actorId: z.string().uuid(),
  actorType: z.nativeEnum(Role),
  meta: z.record(z.any()).optional(),
});
