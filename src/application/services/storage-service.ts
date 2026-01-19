import { type Result } from "@/src/entities/schemas";
import { type FileUpload } from "@/src/entities/schemas/Common.schema";

export interface IStorageService {
  uploadFile(file: File): Promise<Result<FileUpload>>;
  deleteFile(url: string): Promise<Result<boolean>>;
  getFileUrl(filename: string): Promise<Result<string>>;
}
