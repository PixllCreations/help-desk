import { NextResponse } from "next/server";

export interface FileValidationOptions {
  maxFileSize: number;
  maxFiles: number;
  allowedTypes: string[];
}

export interface FileValidationResult {
  success: boolean;
  validatedFiles?: File[];
  error?: {
    message: string;
    details?: string[];
  };
}

const DEFAULT_OPTIONS: FileValidationOptions = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  maxFiles: 5,
  allowedTypes: [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "application/zip",
  ],
};

export function validateFiles(
  files: File[],
  options: Partial<FileValidationOptions> = {},
): FileValidationResult {
  const {
    maxFileSize = DEFAULT_OPTIONS.maxFileSize,
    maxFiles = DEFAULT_OPTIONS.maxFiles,
    allowedTypes = DEFAULT_OPTIONS.allowedTypes,
  } = options;

  if (files.length > maxFiles) {
    return {
      success: false,
      error: {
        message: "File validation failed",
        details: [`Maximum ${maxFiles} files allowed`],
      },
    };
  }

  const fileValidationErrors: string[] = [];
  const validatedFiles: File[] = [];

  for (const file of files) {
    if (!(file instanceof File)) continue;

    // Check file size
    if (file.size > maxFileSize) {
      fileValidationErrors.push(
        `${file.name}: File size exceeds ${maxFileSize / (1024 * 1024)}MB limit`,
      );
      continue;
    }

    // Check file type
    if (!allowedTypes.includes(file.type)) {
      fileValidationErrors.push(`${file.name}: File type not allowed`);
      continue;
    }

    validatedFiles.push(file);
  }

  if (fileValidationErrors.length > 0) {
    return {
      success: false,
      error: {
        message: "File validation failed",
        details: fileValidationErrors,
      },
    };
  }

  return {
    success: true,
    validatedFiles,
  };
}
