import type { IUserRepository } from "../repositories/User.repository";
import {
  User,
  UserSchema,
  CreateUserOptions,
  UpdateUserOptions,
  UserSearch,
  CreateUserOptionsSchema,
  UpdateUserOptionsSchema,
} from "../../entities/schemas/user";
import { makeError, makeSafeSuccess, type Result } from "@/src/entities/schemas";
import { inject, injectable } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";

export interface CreateUserRequest {
  data: CreateUserOptions;
}

@injectable()
export class CreateUser {
  constructor(
    @inject(INJECTION_TOKENS.IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(request: CreateUserRequest): Promise<Result<User>> {
    const { data } = request;

    try {
      // Validate data against schema
      const validatedData = CreateUserOptionsSchema.parse(data);

      const res = await this.userRepository.create(validatedData);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to create user");
      }

      return makeSafeSuccess(UserSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface UpdateUserRequest {
  id: string;
  updates: UpdateUserOptions;
}

@injectable()
export class UpdateUser {
  constructor(
    @inject(INJECTION_TOKENS.IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(request: UpdateUserRequest): Promise<Result<User>> {
    const { updates } = request;

    try {
      // Validate updates against schema
      const validatedUpdates = UpdateUserOptionsSchema.parse(updates);

      const res = await this.userRepository.update(validatedUpdates);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to update user");
      }

      return makeSafeSuccess(UserSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class GetUser {
  constructor(
    @inject(INJECTION_TOKENS.IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(request: { id: string }): Promise<Result<User>> {
    const { id } = request;

    try {
      const res = await this.userRepository.findById(id);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "User not found");
      }

      return makeSafeSuccess(UserSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface GetUserByEmailRequest {
  email: string;
}

@injectable()
export class GetUserByEmail {
  constructor(
    @inject(INJECTION_TOKENS.IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(request: GetUserByEmailRequest): Promise<Result<User>> {
    const { email } = request;

    try {
      const res = await this.userRepository.findByEmail(email);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "User not found");
      }

      return makeSafeSuccess(UserSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface DeleteUserRequest {
  id: string;
}

@injectable()
export class DeleteUser {
  constructor(
    @inject(INJECTION_TOKENS.IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(request: DeleteUserRequest): Promise<Result<{ message: string }>> {
    const { id } = request;

    try {
      const user = await this.userRepository.findById(id);
      if (!user.success || !user.data) {
        return makeError("User not found");
      }

      await this.userRepository.delete(id);
      return { success: true, data: { message: "User deleted successfully" } };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

export interface GetUserByAuthIdRequest {
  authId: string;
}

@injectable()
export class GetUserByAuthId {
  constructor(
    @inject(INJECTION_TOKENS.IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(request: GetUserByAuthIdRequest): Promise<Result<User>> {
    const { authId } = request;

    try {
      const res = await this.userRepository.findByAuthId(authId);

      if (!res.success || !res.data) {
        return makeError(res.error ?? "User not found");
      }

      return makeSafeSuccess(UserSchema, res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}

@injectable()
export class SearchUsers {
  constructor(
    @inject(INJECTION_TOKENS.IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(searchParams: UserSearch): Promise<Result<User[]>> {
    try {
      const res = await this.userRepository.search(searchParams);
      if (!res.success || !res.data) {
        return makeError(res.error ?? "Failed to search users");
      }

      return makeSafeSuccess(UserSchema.array(), res.data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
      return makeError(errorMessage);
    }
  }
}
