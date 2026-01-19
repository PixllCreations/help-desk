import { type ITicketMessageRepository } from "../repositories/ticket.message.repository";
import { type ITicketRepository } from "../repositories/ticket.repository";
import { type ITicketNotificationService } from "../services/ticket-notification.service";
import {
  TicketMessage,
  TicketMessageSchema,
} from "@/src/entities/models/ticket/ticket.message.model";
import {
  CreateTicketMessageOptions,
  makeError,
  makeSafeSuccess,
  UpdateTicketMessageOptions,
  type Result,
} from "@/src/entities/schemas";
import { type Logger } from "@/src/infrastructure/logger";
import { type IStorageService } from "@/src/application/services/storage-service";
import { type FileUpload } from "@/src/entities/schemas/Common.schema";
import { type IAttachmentRepository } from "../repositories/attachment.repository";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface CreateTicketMessageRequest {
  data: CreateTicketMessageOptions;
  files?: File[];
}

@injectable()
export class CreateTicketMessage {
  constructor(
    @inject(INJECTION_TOKENS.ITicketMessageRepository)
    private readonly messageRepository: ITicketMessageRepository,
    @inject(INJECTION_TOKENS.ITicketRepository)
    private readonly ticketRepository: ITicketRepository,
    @inject(INJECTION_TOKENS.ITicketNotificationService)
    private readonly notificationService: ITicketNotificationService,
    @inject(INJECTION_TOKENS.IStorageService)
    private readonly storageService: IStorageService,
    @inject(INJECTION_TOKENS.ILogger)
    private readonly logger: Logger,
  ) {}

  async execute(request: CreateTicketMessageRequest): Promise<Result<TicketMessage>> {
    const { data, files = [] } = request;

    try {
      this.logger.info("Creating message", {
        ticketId: data.ticketId,
        authorEmail: data.authorId,
        authorType: data.authorType,
        internalOnly: data.internalOnly,
        content: data.content,
        filesCount: files.length,
      });

      // Upload files if any
      const attachments: FileUpload[] = [];
      if (files.length > 0) {
        this.logger.info("Uploading files", { count: files.length });

        for (const file of files) {
          const uploadResult = await this.storageService.uploadFile(file);
          if (!uploadResult.success) {
            this.logger.error("Failed to upload file", {
              filename: file.name,
              error: uploadResult.error,
            });
            return makeError(`Failed to upload file ${file.name}: ${uploadResult.error}`);
          }
          attachments.push(uploadResult.data);
        }

        this.logger.info("Files uploaded successfully", {
          count: attachments.length,
        });
      }

      // Create message with attachments
      const messageData = {
        ...data,
        attachments,
      };

      const res = await this.messageRepository.create(messageData);

      if (!res.success || !res.data) {
        this.logger.error("Failed to create message", { error: res.error });
        return makeError(res.error ?? "Failed to create message");
      }

      this.logger.info("Message created successfully", {
        messageId: res.data.id,
        attachments: attachments.length,
      });

      // Send email notification for the message (unless it's internal-only)
      if (!data.internalOnly) {
        try {
          // Get the ticket to send email notification
          const ticketResult = await this.ticketRepository.findById(data.ticketId);
          
          if (ticketResult.success && ticketResult.data) {
            const ticket = ticketResult.data;
            
            // Only send email if ticket has an email thread ID
            if (ticket.emailThreadId) {
              await this.notificationService.sendMessageNotification(ticket, res.data);
              this.logger.info("Email notification sent for message", {
                messageId: res.data.id,
                ticketId: ticket.id,
              });
            } else {
              this.logger.warn("Skipping email notification - ticket has no email thread ID", {
                messageId: res.data.id,
                ticketId: ticket.id,
              });
            }
          }
        } catch (emailError) {
          // Log error but don't fail the message creation
          this.logger.error("Failed to send email notification for message", {
            messageId: res.data.id,
            error: emailError instanceof Error ? emailError.message : "Unknown error",
          });
        }
      }

      return makeSafeSuccess(TicketMessageSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      this.logger.error("Error creating message", { error: errorMessage });
      return makeError(errorMessage);
    }
  }
}

export interface UpdateTicketMessageRequest {
  id: string;
  updates: UpdateTicketMessageOptions;
}

@injectable()
export class UpdateTicketMessage {
  constructor(
    @inject(INJECTION_TOKENS.ITicketMessageRepository)
    private readonly messageRepository: ITicketMessageRepository,
    @inject(INJECTION_TOKENS.ILogger)
    private readonly logger: Logger,
  ) {}

  async execute(request: UpdateTicketMessageRequest): Promise<Result<TicketMessage>> {
    const { id, updates } = request;

    try {
      this.logger.info("Updating message", { messageId: id });

      const res = await this.messageRepository.update(updates);

      if (!res.success || !res.data) {
        this.logger.error("Failed to update message", {
          messageId: id,
          error: res.error,
        });
        return makeError(res.error ?? "Failed to update message");
      }

      this.logger.info("Message updated successfully", { messageId: id });

      return makeSafeSuccess(TicketMessageSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      this.logger.error("Error updating message", {
        messageId: id,
        error: errorMessage,
      });
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class GetTicketMessage {
  constructor(
    @inject(INJECTION_TOKENS.ITicketMessageRepository)
    private readonly messageRepository: ITicketMessageRepository,
    private readonly logger: Logger,
  ) {}

  async execute(request: { id: string }): Promise<Result<TicketMessage>> {
    const { id } = request;

    try {
      this.logger.info("Fetching message", { messageId: id });

      const res = await this.messageRepository.findById(id);

      if (!res.success || !res.data) {
        this.logger.warn("Message not found", { messageId: id });
        return makeError(res.error ?? "Message not found");
      }

      this.logger.info("Message fetched successfully", { messageId: id });

      return makeSafeSuccess(TicketMessageSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      this.logger.error("Error fetching message", {
        messageId: id,
        error: errorMessage,
      });
      return makeError(errorMessage);
    }
  }
}

export interface GetMessagesByTicketRequest {
  ticketId: string;
}

@injectable()
export class GetTicketMessages {
  constructor(
    @inject(INJECTION_TOKENS.ITicketMessageRepository)
    private readonly messageRepository: ITicketMessageRepository,
    @inject(INJECTION_TOKENS.IAttachmentRepository)
    private readonly attachmentRepository: IAttachmentRepository,
    @inject(INJECTION_TOKENS.ILogger)
    private readonly logger: Logger,
  ) {}

  async execute(request: GetMessagesByTicketRequest): Promise<Result<TicketMessage[]>> {
    const { ticketId } = request;

    try {
      this.logger.info("Fetching messages for ticket", { ticketId });

      const res = await this.messageRepository.findByTicketId(ticketId);

      if (!res.success) {
        this.logger.error("Failed to get messages", {
          ticketId,
          error: res.error,
        });
        return makeError(res.error ?? "Failed to get messages");
      }

      this.logger.info("Messages fetched successfully", {
        ticketId,
        count: res.data.length,
      });

      return makeSafeSuccess(TicketMessageSchema.array(), res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      this.logger.error("Error fetching messages", {
        ticketId,
        error: errorMessage,
      });
      return makeError(errorMessage);
    }
  }
}

export interface DeleteMessageRequest {
  id: string;
}

@injectable()
export class DeleteTicketMessage {
  constructor(
    @inject(INJECTION_TOKENS.ITicketMessageRepository)
    private readonly messageRepository: ITicketMessageRepository,
    @inject(INJECTION_TOKENS.IAttachmentRepository)
    private readonly attachmentRepository: IAttachmentRepository,
    @inject(INJECTION_TOKENS.IStorageService)
    private readonly storageService: IStorageService,
    @inject(INJECTION_TOKENS.ILogger)
    private readonly logger: Logger,
  ) {}

  async execute(request: DeleteMessageRequest): Promise<Result<{ message: string }>> {
    const { id } = request;

    try {
      this.logger.info("Deleting message", { messageId: id });

      const message = await this.messageRepository.findById(id);
      if (!message.success || !message.data) {
        this.logger.warn("Message not found", { messageId: id });
        return makeError("Message not found");
      }

      await this.messageRepository.delete(id);

      this.logger.info("Message deleted successfully", { messageId: id });

      return { success: true, data: { message: "Message deleted successfully" } };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      this.logger.error("Error deleting message", {
        messageId: id,
        error: errorMessage,
      });
      return makeError(errorMessage);
    }
  }
}
