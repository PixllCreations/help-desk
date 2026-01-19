import { pgEnum } from "drizzle-orm/pg-core";

export function drizzleEnumFromTsEnum<T extends Record<string, string>>(name: string, enumObj: T) {
  return pgEnum(name, Object.values(enumObj) as [string, ...string[]]);
}
