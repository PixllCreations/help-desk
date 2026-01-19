import { User, CreateUserOptions, UpdateUserOptions } from "../../entities/models/user.entity";
import { Result } from "@/src/entities/schemas";
import { UserSearch } from "../../entities/schemas/user";

export interface IUserRepository {
  // Core CRUD operations
  create(data: CreateUserOptions): Promise<Result<User>>;
  findById(id: string): Promise<Result<User>>;
  findByEmail(email: string): Promise<Result<User>>;
  findByAuthId(authId: string): Promise<Result<User>>;
  update(updates: UpdateUserOptions): Promise<Result<User>>;
  delete(id: string): Promise<Result<void>>;

  // Search and filtering
  search(searchParams: UserSearch): Promise<Result<User[]>>;
  findAll(): Promise<Result<User[]>>;
  findByIds(ids: string[]): Promise<Result<User[]>>;
}
