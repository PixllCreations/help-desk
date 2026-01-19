export class DatabaseError extends Error {
  constructor(message: string, public originalError?: any) {
    super(message);
    this.name = "DatabaseError";
  }
}

export function handleDatabaseError(error: any): never {
  if (error instanceof DatabaseError) {
    throw error;
  }

  if (error.code === "23505") {
    throw new DatabaseError("A record with this data already exists", error);
  }

  if (error.code === "23503") {
    throw new DatabaseError("Referenced record does not exist", error);
  }

  throw new DatabaseError("An unexpected database error occurred", error);
}
