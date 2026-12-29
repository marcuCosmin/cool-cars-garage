import { fileEntityTypes } from "@/globals/requests/requests.const"
import type { FileEntityType } from "@/globals/requests/requests.model"

export const isValidFileEntityType = (
  value: unknown
): value is FileEntityType =>
  fileEntityTypes.some(fileEntityType => fileEntityType === value)
