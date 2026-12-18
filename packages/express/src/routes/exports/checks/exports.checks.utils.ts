import path from "path"

import { fileTypeFromBuffer } from "file-type"

import { defectTypeLabels } from "@/globals/firestore/firestore.const"
import { checksBulkExportFormFields } from "@/globals/forms/forms.const"

import { formatUserName } from "@/globals/utils/formatUserName"
import { parseTimestampForDisplay } from "@/globals/utils/parseTimestampForDisplay"

import { getFormValidationResult } from "@/utils/get-form-validation-result"
import { handleError } from "@/utils/handle-error"

import { storage } from "@/backend/firebase/config"

import type {
  CheckWithDriver,
  DefectType,
  DocWithID,
  FaultDoc,
  FullCheck,
  IncidentDoc
} from "@/globals/firestore/firestore.model"

import type { ExportPayload } from "@/globals/requests/requests.model"

import type { GeneratedExportFile } from "../exports.model"

export type CheckFilenameData = Pick<
  CheckWithDriver,
  "carId" | "creationTimestamp" | "driver"
>

type GetTimestampFilterValueProps = {
  filters: ExportPayload<"checks">["filters"]
  operator: ">=" | "<="
}

const getTimestampFilterValue = ({
  filters,
  operator
}: GetTimestampFilterValueProps) => {
  const timestampFilter = filters?.find(
    ([field, filterOperator]) =>
      field === "creationTimestamp" && filterOperator === operator
  )

  const timestamp = timestampFilter?.[2]

  return typeof timestamp === "number" ? timestamp : undefined
}

export const getChecksRangeName = (
  filters: ExportPayload<"checks">["filters"]
) => {
  const startTimestamp = getTimestampFilterValue({ filters, operator: ">=" })
  const endTimestamp = getTimestampFilterValue({ filters, operator: "<=" })

  if (!startTimestamp || !endTimestamp) {
    return "Reports"
  }

  const displayedRange = [startTimestamp, endTimestamp]
    .map(timestamp =>
      parseTimestampForDisplay({ timestamp, includeTime: false })
    )
    .join(" - ")

  return `Reports ${displayedRange}`
}

export const getChecksExtraValidationError = async ({
  filters
}: ExportPayload<"checks">) => {
  const isSingleCheckExport = filters?.some(([field]) => field === "__name__")

  if (isSingleCheckExport) {
    return
  }

  const { errors } = await getFormValidationResult({
    schema: checksBulkExportFormFields,
    data: {
      startTimestamp: getTimestampFilterValue({ filters, operator: ">=" }),
      endTimestamp: getTimestampFilterValue({ filters, operator: "<=" })
    }
  })

  const [error] = Object.values(errors ?? {})

  return error
}

export const getCheckFilenameBase = ({
  carId,
  creationTimestamp,
  driver
}: CheckFilenameData) => {
  const driverName = formatUserName(driver)
  const parsedTimestamp = parseTimestampForDisplay({
    timestamp: creationTimestamp,
    includeTime: false
  })

  return `Check ${carId} ${driverName} ${parsedTimestamp}`
}

type GetDefectAttachmentFilenameProps = {
  check: CheckFilenameData
  type: DefectType
  defectNumber: number
  resolutionFileUrl: string
}

export const getDefectAttachmentFilename = ({
  check,
  type,
  defectNumber,
  resolutionFileUrl
}: GetDefectAttachmentFilenameProps) =>
  `${getCheckFilenameBase(check)} - ${defectTypeLabels[type].singular} ${defectNumber}${path.extname(resolutionFileUrl)}`

type GetDefectsByCheckIdsProps<Defect extends FaultDoc | IncidentDoc> = {
  checkIds: string[]
  fetchDefects: (
    filter: ["checkId", "in", string[]]
  ) => Promise<DocWithID<Defect>[]>
}

export const getDefectsByCheckIds = async <
  Defect extends FaultDoc | IncidentDoc
>({
  checkIds,
  fetchDefects
}: GetDefectsByCheckIdsProps<Defect>): Promise<
  Map<string, DocWithID<Defect>[]>
> => {
  if (!checkIds.length) {
    return new Map()
  }

  const defects = await fetchDefects(["checkId", "in", checkIds])

  const defectsByCheckId = new Map<string, DocWithID<Defect>[]>()

  defects.forEach(defect => {
    const checkDefects = defectsByCheckId.get(defect.checkId)

    if (checkDefects) {
      checkDefects.push(defect)
    } else {
      defectsByCheckId.set(defect.checkId, [defect])
    }
  })

  return defectsByCheckId
}

type GetDefectsAttachmentsDataProps = {
  defects: Pick<FaultDoc | IncidentDoc, "resolutionFileUrl">[]
  type: DefectType
}

const getDefectsAttachmentsData = ({
  defects,
  type
}: GetDefectsAttachmentsDataProps) =>
  defects.flatMap(({ resolutionFileUrl }, index) =>
    resolutionFileUrl
      ? [{ type, defectNumber: index + 1, resolutionFileUrl }]
      : []
  )

type GetDefectsAttachmentsProps = {
  fullCheck: FullCheck
  signal: AbortSignal
}

type DefectAttachmentResult = {
  filename: string
  file: GeneratedExportFile | null
}

export const getDefectsAttachmentResults = ({
  fullCheck: { carId, creationTimestamp, driver, faults, incidents },
  signal
}: GetDefectsAttachmentsProps): Promise<DefectAttachmentResult[]> => {
  const faultsAttachmentsData = getDefectsAttachmentsData({
    defects: faults,
    type: "faults"
  })
  const incidentsAttachmentsData = getDefectsAttachmentsData({
    defects: incidents,
    type: "incidents"
  })

  const attachmentsData = [
    ...faultsAttachmentsData,
    ...incidentsAttachmentsData
  ]

  return Promise.all(
    attachmentsData.map(async ({ type, defectNumber, resolutionFileUrl }) => {
      const filename = getDefectAttachmentFilename({
        check: { carId, creationTimestamp, driver },
        type,
        defectNumber,
        resolutionFileUrl
      })

      try {
        signal.throwIfAborted()

        const [buffer] = await storage
          .bucket()
          .file(resolutionFileUrl)
          .download()

        const fileType = await fileTypeFromBuffer(buffer)

        return {
          filename,
          file: {
            filename,
            buffer,
            contentType: fileType?.mime ?? "application/octet-stream"
          }
        }
      } catch (error) {
        if (!signal.aborted) {
          console.log(error)
        }

        return { filename, file: null }
      }
    })
  )
}

export const getDefectsAttachmentFiles = async (
  props: GetDefectsAttachmentsProps
): Promise<GeneratedExportFile[]> => {
  const attachmentResults = await getDefectsAttachmentResults(props)

  if (attachmentResults.some(({ file }) => !file)) {
    return handleError({
      message: "Could not download the attachments, please try again",
      shouldForwardToClient: true
    })
  }

  return attachmentResults.flatMap(({ file }) => (file ? [file] : []))
}

export const getCheckFilename = (check: CheckFilenameData) =>
  `${getCheckFilenameBase(check)}.pdf`
