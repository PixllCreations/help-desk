import { toZodEnum } from "@/lib/utils/enums";

export enum SLAStatus {
  Normal = "NORMAL",
  Warning = "WARNING",
  Breach = "BREACH",
}

export const SLAStatusSchema = toZodEnum(SLAStatus);
