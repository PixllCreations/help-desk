import { injectable, inject } from "tsyringe";
import { INJECTION_TOKENS } from "@/di/types/injection-tokens";
import type { IUserRepository } from "@/src/application/repositories/User.repository";
import { BaseController, ControllerResponse } from "./Base.controller";
import {
  UserDTO,
  CreateUserDTO,
  UpdateUserDTO,
  UserSearchDTO,
  CreateUserDTOSchema,
  UpdateUserDTOSchema,
} from "../dtos/user.dto";

@injectable()
export class UserController extends BaseController {
  constructor(
    @inject(INJECTION_TOKENS.IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {
    super();
  }

  async createUser(data: CreateUserDTO): Promise<ControllerResponse<UserDTO>> {
    return this.execute(
      async () => {
        // Validate data against schema
        const validatedData = CreateUserDTOSchema.parse(data);

        const result = await this.userRepository.create(validatedData);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Failed to create user");
        }
        return this.success(result.data);
      },
      { data },
    );
  }

  async getUser(id: string): Promise<ControllerResponse<UserDTO>> {
    return this.execute(
      async () => {
        const result = await this.userRepository.findById(id);
        if (!result.success) {
          return this.error(result.error ?? "Internal Server Error");
        }
        return this.success(result.data ?? null);
      },
      { id },
    );
  }

  async getUserByEmail(email: string): Promise<ControllerResponse<UserDTO>> {
    return this.execute(
      async () => {
        const result = await this.userRepository.findByEmail(email);
        if (!result.success) {
          return this.error(result.error ?? "Internal Server Error");
        }
        return this.success(result.data ?? null);
      },
      { email },
    );
  }

  async getUserByAuthId(authId: string): Promise<ControllerResponse<UserDTO>> {
    return this.execute(
      async () => {
        const result = await this.userRepository.findByAuthId(authId);
        if (!result.success) {
          return this.error(result.error ?? "Internal Server Error");
        }
        return this.success(result.data ?? null);
      },
      { authId },
    );
  }

  async updateUser(updates: UpdateUserDTO): Promise<ControllerResponse<UserDTO>> {
    return this.execute(
      async () => {
        // Validate updates against schema
        const validatedUpdates = UpdateUserDTOSchema.parse(updates);

        const result = await this.userRepository.update(validatedUpdates);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "User not found");
        }
        return this.success(result.data);
      },
      { updates },
    );
  }

  async deleteUser(id: string): Promise<ControllerResponse<{ message: string }>> {
    return this.execute(
      async () => {
        await this.userRepository.delete(id);
        return this.success({ message: "User deleted successfully" });
      },
      { id },
    );
  }

  async searchUsers(searchParams: UserSearchDTO): Promise<ControllerResponse<UserDTO[]>> {
    return this.execute(
      async () => {
        const result = await this.userRepository.search(searchParams);
        if (!result.success || !result.data) {
          return this.error(result.error ?? "Failed to search users");
        }
        return this.success(result.data);
      },
      { searchParams },
    );
  }
}
