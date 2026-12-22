import { firebaseAuth } from "@/firebase/firebase.config"

import { exportWarningsHeader } from "@/globals/requests/requests.const"

import type {
  UserCreateData,
  SignUpData,
  UserEditData,
  SignUpFormData,
  ResolveDefectFields
} from "@/globals/forms/forms.const"
import type {
  ReiniviteUserPayload,
  UserActiveStateUpdatePayload,
  GetUsersResponse,
  GetUsersMeResponse,
  GetUsersOptionsResponse,
  GetCarsResponse,
  GetCarsOptionsResponse,
  GetReportsConfigResponse,
  UpdateReportsConfigPayload,
  GetCheckResponse,
  CreateUserResponse,
  RegisterUserResponse,
  ResolveDefectResponse,
  FileUploadResponse,
  FileEntityType,
  ExportableResources,
  ExportPayload,
  ExportWarnings
} from "@/globals/requests/requests.model"
import type { fileUploadFieldName } from "@/globals/requests/requests.const"
import type { DistributiveOmit } from "@/globals/model"
import type {
  ReportsQuestionsCategory,
  UserDoc
} from "@/globals/firestore/firestore.model"

const baseUrl = import.meta.env.VITE_API_URL

type ApiErrorResponse = {
  error: string
}

type ApiDataResponse = {
  message: string
}

type BlobResponse = {
  blob: Blob
  fileName: string
}

type ExportResponse = BlobResponse & {
  warnings?: Partial<ExportWarnings>
}

type AuthTokenResponse = {
  authToken: string
}

type ApiConfig =
  | { path: "/users"; method: "GET"; response: GetUsersResponse }
  | { path: "/users/me"; method: "GET"; response: GetUsersMeResponse }
  | {
      path: "/users/options" | `/users/options?role=${UserDoc["role"]}`
      method: "GET"
      response: GetUsersOptionsResponse
    }
  | {
      path: "/users"
      method: "POST"
      payload: UserCreateData
      response: CreateUserResponse
    }
  | {
      path: "/users"
      method: "PATCH"
      payload: UserEditData
      response: CreateUserResponse
    }
  | {
      path: "/users/register"
      method: "POST"
      payload: SignUpFormData
      response: RegisterUserResponse
    }
  | {
      path: "/users/create-from-invitation"
      method: "POST"
      payload: SignUpData
      response: ApiDataResponse
    }
  | {
      path: "/users/update-active-state"
      method: "POST"
      payload: UserActiveStateUpdatePayload
      response: ApiDataResponse
    }
  | {
      path: "/users/generate-auth-token"
      method: "GET"
      response: AuthTokenResponse
    }
  | {
      path: "/users/reinvite"
      method: "POST"
      payload: ReiniviteUserPayload
      response: ApiDataResponse
    }
  | {
      path: `/users?uid=${string}`
      method: "DELETE"
      response: ApiDataResponse
    }
  | { path: "/cars"; method: "GET"; response: GetCarsResponse }
  | { path: "/cars/options"; method: "GET"; response: GetCarsOptionsResponse }
  | {
      path: `/reports-config/${ReportsQuestionsCategory}`
      method: "GET"
      response: GetReportsConfigResponse
    }
  | {
      path: `/reports-config/${ReportsQuestionsCategory}`
      method: "PATCH"
      payload: UpdateReportsConfigPayload
      response: ApiDataResponse
    }
  | { path: `/checks/${string}`; method: "GET"; response: GetCheckResponse }
  | {
      path: `/cars/faults/${string}`
      method: "PATCH"
      payload: ResolveDefectFields
      response: ResolveDefectResponse
    }
  | {
      path: `/cars/incidents/${string}`
      method: "PATCH"
      payload: ResolveDefectFields
      response: ResolveDefectResponse
    }
  | {
      path: `/files?uploadType=${FileEntityType}&resourceId=${string}`
      method: "POST"
      payload: { [fileUploadFieldName]: File }
      isFormData: true
      response: FileUploadResponse
    }
  | {
      path: `/files?filePath=${string}`
      method: "GET"
      responseType: "blob"
      response: BlobResponse
    }
  | {
      path: `/exports/${ExportableResources}`
      method: "POST"
      payload: ExportPayload<ExportableResources>
      responseType: "blob"
      response: ExportResponse
    }

type ExecuteApiRequestProps = DistributiveOmit<ApiConfig, "response">

type ApiResponse<P extends ExecuteApiRequestProps> = Extract<
  ApiConfig,
  Pick<P, "path" | "method">
>["response"]

type ApiRequestOptions = {
  method: ApiConfig["method"]
  headers?: Partial<{
    "Content-Type": "application/json"
    "Authorization": string
  }>
  body?: BodyInit
}

const getRequestOptions = async (request: ExecuteApiRequestProps) => {
  const idToken = await firebaseAuth.currentUser?.getIdToken()

  const { method } = request

  const options: ApiRequestOptions = {
    method
  }

  if (idToken) {
    options.headers = { ...options.headers, Authorization: `Bearer ${idToken}` }
  }

  if (method === "GET" || method === "DELETE") {
    return options
  }

  if ("isFormData" in request && request.isFormData) {
    const formData = new FormData()
    Object.entries(request.payload).forEach(([key, value]) =>
      formData.append(key, value)
    )

    options.body = formData

    return options
  }

  if ("payload" in request) {
    options.headers = { ...options.headers, "Content-Type": "application/json" }
    options.body = JSON.stringify(request.payload)

    return options
  }
}

const getExportWarnings = (
  response: Response
): Partial<ExportWarnings> | undefined => {
  const encodedWarnings = response.headers.get(exportWarningsHeader)

  if (!encodedWarnings) {
    return
  }

  try {
    const {
      failedReports,
      failedReportsCount,
      failedAttachments,
      failedAttachmentsCount
    } = JSON.parse(
      decodeURIComponent(encodedWarnings)
    ) as Partial<ExportWarnings>

    if (
      !Array.isArray(failedReports) ||
      typeof failedReportsCount !== "number" ||
      !Array.isArray(failedAttachments) ||
      typeof failedAttachmentsCount !== "number"
    ) {
      return {}
    }

    return {
      failedReports,
      failedReportsCount,
      failedAttachments,
      failedAttachmentsCount
    }
  } catch {
    return {}
  }
}

const getExportFileName = (response: Response) => {
  const encodedFileName = response.headers
    .get("Content-Disposition")
    ?.match(/filename\*=UTF-8''(.+)/)?.[1]

  return encodedFileName ? decodeURIComponent(encodedFileName) : "download"
}

export const executeApiRequest = async <P extends ExecuteApiRequestProps>(
  props: P
): Promise<ApiResponse<P>> => {
  const options = await getRequestOptions(props)

  const response = await fetch(`${baseUrl}${props.path}`, options)

  if (!response.ok) {
    const errorData = (await response.json()) as ApiErrorResponse
    throw new Error(errorData.error)
  }

  if ("responseType" in props && props.responseType === "blob") {
    const blobResponse: ExportResponse = {
      blob: await response.blob(),
      fileName: getExportFileName(response)
    }

    const warnings = getExportWarnings(response)

    if (warnings) {
      blobResponse.warnings = warnings
    }

    return blobResponse as ApiResponse<P>
  }

  return (await response.json()) as ApiResponse<P>
}
