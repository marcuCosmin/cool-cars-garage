import { getCheckFiles, getChecksArchiveName } from "./exports.checks"
import { getChecksExtraValidationError } from "./exports.checks.utils"

import type {
  ExportableResources,
  ExportPayload
} from "@/globals/requests/requests.model"
import type { GetArchiveName, GetFiles } from "./exports.model"

type ExportsConfig = {
  [Resource in ExportableResources]: {
    getFiles: GetFiles<Resource>
    getArchiveName: GetArchiveName<Resource>
    getExtraValidationError?: (
      payload: ExportPayload<Resource>
    ) => Promise<string | undefined>
  }
}

export const exportsConfig: ExportsConfig = {
  checks: {
    getFiles: getCheckFiles,
    getArchiveName: getChecksArchiveName,
    getExtraValidationError: getChecksExtraValidationError
  }
}
