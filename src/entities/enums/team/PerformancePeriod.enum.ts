import { z } from "zod";

export enum PerformancePeriod {
  Today = "TODAY",
  Week = "WEEK",
  Month = "MONTH",
  Quarter = "QUARTER",
  Year = "YEAR",
}
export const PerformancePeriodSchema = z.nativeEnum(PerformancePeriod);
