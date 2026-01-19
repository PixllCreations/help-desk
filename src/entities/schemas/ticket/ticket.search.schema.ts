import { z } from "zod";
import { searchParamsSchema, paginationParamsSchema } from "../Common.schema";
import {
  SLAStatusSchema,
  TicketCategorySchema,
  TicketPrioritySchema,
} from "@/src/entities/enums/ticket";
import { TicketStatusArraySchema } from "@/src/entities/enums/ticket/TicketStatus.enum";

export const TicketSearchSchema = searchParamsSchema
  .extend({
    filters: z
      .object({
        status: TicketStatusArraySchema.optional(),
        priority: TicketPrioritySchema.optional(),
        category: TicketCategorySchema.optional(),
        userEmail: z.string().email().optional(),
        assignedTo: z.string().uuid().optional(),
        teamId: z.string().uuid().optional(),
        slaStatus: SLAStatusSchema.optional(),
        hasAttachments: z.boolean().optional(),
        dateRange: z
          .object({
            from: z.date().optional(),
            to: z.date().optional(),
          })
          .optional(),
      })
      .optional(),
    sort: z.enum(["subject", "createdAt", "updatedAt", "priority", "status"]).optional(),
  })
  .merge(paginationParamsSchema);

export type TicketSearchParams = z.infer<typeof TicketSearchSchema>;
