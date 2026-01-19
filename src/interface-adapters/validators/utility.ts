import { ZodObject, ZodRawShape } from "zod";

export const requireId = <T extends ZodRawShape>(schema: ZodObject<T>) =>
  schema.partial().extend({
    id: schema.shape.id,
  });
