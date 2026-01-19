import { eq, and, or, like, desc, asc, inArray } from "drizzle-orm";

import type { IUserRepository } from "@/src/application/repositories/User.repository";
import {
  User,
  UserSchema,
  CreateUserOptions,
  UpdateUserOptions,
  UserSearch,
  Role,
} from "@/src/entities/models/user.entity";
import { makeError, makeSafeSuccess, makeSuccess, Result } from "@/src/entities/schemas";
import { db, users } from "../database";
import { injectable } from "tsyringe";
import { CreateUserOptionsSchema } from "@/src/entities/schemas/user";

type UserRow = typeof users.$inferSelect;

@injectable()
export class UserRepositoryImpl implements IUserRepository {
  private mapToentities(row: UserRow | undefined): User | null {
    if (!row) {
      return null;
    }

    return {
      id: row.id,
      authId: row.authId,
      email: row.email,
      role: row.role as Role,
      isActive: row.isActive ?? true,
      phone: row.phone ?? undefined,
      firstName: row.firstName ?? undefined,
      lastName: row.lastName ?? undefined,
      avatarUrl: row.avatarUrl ?? undefined,
      createdAt: row.createdAt ?? new Date(),
      updatedAt: row.updatedAt ?? new Date(),
    };
  }

  async findAll(): Promise<Result<User[]>> {
    let rows: UserRow[] = [];
    try {
      rows = await db.select().from(users);
    } catch (err) {
      return makeError("Internal Server Error");
    }
    const dbUsers = rows
      .map((row) => this.mapToentities(row))
      .filter((user) => user !== null) as User[];
    return makeSafeSuccess(UserSchema.array(), dbUsers);
  }

  async findById(id: string): Promise<Result<User>> {
    let row: UserRow | undefined;
    try {
      [row] = await db.select().from(users).where(eq(users.id, id));
    } catch (err) {
      return makeError("Internal Server Error");
    }
    const user = this.mapToentities(row);
    if (!user) {
      return makeError("User not found");
    }
    return makeSafeSuccess(UserSchema, user);
  }

  async findByEmail(email: string): Promise<Result<User>> {
    let row: UserRow | undefined;
    try {
      [row] = await db.select().from(users).where(eq(users.email, email));
    } catch (err) {
      return makeError("Internal Server Error");
    }
    const user = this.mapToentities(row);
    if (!user) {
      return makeError("User not found");
    }
    return makeSafeSuccess(UserSchema, user);
  }

  async findByAuthId(authId: string): Promise<Result<User>> {
    let row: UserRow | undefined;
    try {
      [row] = await db.select().from(users).where(eq(users.authId, authId));
    } catch (err) {
      return makeError("Internal Server Error");
    }
    const user = this.mapToentities(row);
    if (!user) {
      return makeError("User not found");
    }
    return makeSafeSuccess(UserSchema, user);
  }

  async create(data: CreateUserOptions): Promise<Result<User>> {
    try {
      console.log("UserRepository.create - Attempting to insert user:", data);

      // Validate data against schema
      const validatedData = CreateUserOptionsSchema.parse(data);

      const insertValues = {
        authId: validatedData.authId,
        email: validatedData.email,
        role: validatedData.role,
        isActive: true,
        phone: validatedData.phone,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        avatarUrl: validatedData.avatarUrl,
      };

      console.log("UserRepository.create - Insert values:", insertValues);

      const [row] = await db.insert(users).values(insertValues).returning();

      console.log("UserRepository.create - Insert successful, returned row:", row);
      const user = this.mapToentities(row);
      if (!user) {
        return makeError("Internal Server Error");
      }
      return makeSafeSuccess(UserSchema, user);
    } catch (error) {
      console.error("Database error in UserRepository.create:", {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        data,
        errorName: error instanceof Error ? error.name : "Unknown",
        errorCause: error instanceof Error ? error.cause : undefined,
      });

      // Try to extract more specific error information
      if (error && typeof error === "object" && "code" in error) {
        console.error("Database error code:", error.code);
      }

      return makeError(
        `Failed to create user: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async update(updates: UpdateUserOptions): Promise<Result<User>> {
    const [row] = await db
      .update(users)
      .set({
        authId: updates.authId,
        role: updates.role,
        isActive: true,
        phone: updates.phone,
        firstName: updates.firstName,
        lastName: updates.lastName,
        avatarUrl: updates.avatarUrl,
        updatedAt: new Date(),
      })
      .where(eq(users.id, updates.id))
      .returning();
    const user = this.mapToentities(row);
    if (!user) {
      return makeError("User not found");
    }
    return makeSafeSuccess(UserSchema, user);
  }

  async delete(id: string): Promise<Result<void>> {
    await db.delete(users).where(eq(users.id, id));
    return makeSuccess(undefined);
  }

  async search(searchParams: UserSearch): Promise<Result<User[]>> {
    const { query, filters, sort, page = 1, limit = 10 } = searchParams;
    const offset = (page - 1) * limit;

    let whereClause = undefined;
    if (query || filters) {
      const conditions = [];

      if (query) {
        conditions.push(
          or(
            like(users.email, `%${query}%`),
            like(users.firstName, `%${query}%`),
            like(users.lastName, `%${query}%`),
          ),
        );
      }

      if (filters) {
        if (filters.isActive !== undefined) {
          conditions.push(eq(users.isActive, filters.isActive));
        }
        if (filters.role) {
          conditions.push(eq(users.role, filters.role));
        }
      }

      if (conditions.length > 0) {
        whereClause = and(...conditions);
      }
    }

    const rows = await db
      .select()
      .from(users)
      .where(whereClause)
      .orderBy(
        sort ? (sort === "email" ? asc(users.email) : desc(users[sort])) : desc(users.createdAt),
      )
      .limit(limit)
      .offset(offset);

    const dbUsers = rows
      .map((row) => this.mapToentities(row))
      .filter((user) => user !== null) as User[];
    return makeSafeSuccess(UserSchema.array(), dbUsers);
  }

  async findByIds(ids: string[]): Promise<Result<User[]>> {
    if (ids.length === 0) {
      return makeSuccess([]);
    }

    const rows = await db.select().from(users).where(inArray(users.id, ids));
    const dbUsers = rows
      .map((row) => this.mapToentities(row))
      .filter((user) => user !== null) as User[];
    return makeSafeSuccess(UserSchema.array(), dbUsers);
  }
}
