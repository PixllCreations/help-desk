"use server";

import { container } from "@/di/container";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import {
  CreateTicketMessageDTO,
  TicketMessageDTO,
} from "@/src/interface-adapters/dtos/message.dto";
import { GetTicketMessages, CreateTicketMessage } from "@/src/application/use-cases/Message.uc";
import { CreateUser } from "@/src/application/use-cases/User.uc";
import { IAuthService } from "@/src/application/services/Auth.service";
import { IUserRepository } from "@/src/application/repositories/User.repository";
import { UserController } from "@/src/interface-adapters/controllers";
import { Role } from "@/src/entities/enums";

export async function getTicketMessages(ticketId: string) {
  try {
    const getMessages = container.resolve<GetTicketMessages>(INJECTION_TOKENS.GetMessagesByTicket);
    const result = await getMessages.execute({ ticketId });

    if (!result.success || !result.data) {
      return [];
    }

    // Get unique author IDs
    const authorIds = Array.from(
      new Set(result.data.map((msg) => msg.authorId).filter(Boolean)),
    ) as string[];

    // Fetch user data for authors
    let authors: any[] = [];
    if (authorIds.length > 0) {
      const userRepo = container.resolve<IUserRepository>(INJECTION_TOKENS.IUserRepository);
      const usersResult = await userRepo.findByIds(authorIds);
      if (usersResult.success && usersResult.data) {
        authors = usersResult.data;
      }
    }

    // Enrich messages with author data
    const enrichedMessages = result.data.map((message) => {
      const author = authors.find((user) => user.id === message.authorId);
      return {
        id: message.id,
        content: message.content,
        authorType: message.authorType,
        authorEmail: message.authorEmail,
        createdAt: message.createdAt.toISOString(),
        internalOnly: message.internalOnly,
        author: author
          ? {
              id: author.id,
              firstName: author.firstName,
              lastName: author.lastName,
              avatarUrl: author.avatarUrl,
            }
          : null,
      };
    });

    return enrichedMessages;
  } catch (error) {
    console.error("Error getting ticket messages:", error);
    return [];
  }
}

// Frontend form data interface (simplified)
interface CreateMessageForm {
  content: string;
  authorType?: Role;
  internalOnly?: boolean;
}

export async function createTicketMessage(
  ticketId: string,
  data: CreateMessageForm,
): Promise<TicketMessageDTO> {
  try {
    // Get current user auth info
    const authService = container.resolve<IAuthService>(INJECTION_TOKENS.IAuthService);
    const currentUser = await authService.getCurrentUser();
    if (!currentUser.success || !currentUser.data) {
      throw new Error("Unauthorized");
    }

    // Get database user by auth ID, create if doesn't exist
    const userController = container.resolve<UserController>(INJECTION_TOKENS.UserController);
    let dbUser = await userController.getUserByAuthId(currentUser.data.id);

    if (!dbUser.success || !dbUser.data) {
      // User doesn't exist in database, create them
      const createUserUseCase = container.resolve<CreateUser>(INJECTION_TOKENS.CreateUser);
      const newUserResult = await createUserUseCase.execute({
        data: {
          authId: currentUser.data.id,
          email: currentUser.data.email,
          firstName: currentUser.data.firstName ?? "",
          lastName: currentUser.data.lastName ?? "",
          avatarUrl: currentUser.data.avatar,
          role: currentUser.data.isStaff ? Role.Staff : Role.User,
        },
      });

      if (!newUserResult.success || !newUserResult.data) {
        throw new Error("Failed to create user in database");
      }

      dbUser = { success: true, data: newUserResult.data, timestamp: new Date().toISOString() };
    }

    const createMessage = container.resolve<CreateTicketMessage>(
      INJECTION_TOKENS.CreateTicketMessage,
    );
    const result = await createMessage.execute({
      data: {
        ticketId,
        content: data.content,
        authorEmail: currentUser.data.email,
        authorType: data.authorType || Role.Staff,
        internalOnly: data.internalOnly || false,
        authorId: dbUser.data?.id,
      },
      files: [],
    });

    if (!result.success || !result.data) {
      throw new Error(result.error || "Failed to create message");
    }

    return result.data;
  } catch (error) {
    console.error("Error creating ticket message:", error);
    throw error;
  }
}
