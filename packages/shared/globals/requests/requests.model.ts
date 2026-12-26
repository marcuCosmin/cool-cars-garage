import type {
  AuthUser,
  CarDoc,
  CheckDoc,
  DefectType,
  DocWithID,
  FirestoreCollectionsMap,
  FirestoreCollectionsNames,
  FullCheck,
  ReportsQuestionsCategory,
  ReportsQuestionsDoc,
  User,
  UserDoc
} from "../firestore/firestore.model"
import type { checksFilters } from "./requests.const"

export type SearchQueriesOperators =
  | "<"
  | "<="
  | "=="
  | "!="
  | ">="
  | ">"
  | "array-contains"
  | "in"
  | "not-in"
  | "array-contains-any"

export type ExportWarnings = {
  failedReports: string[]
  failedReportsCount: number
  failedAttachments: string[]
  failedAttachmentsCount: number
}

export type SearchFilter<
  Doc extends FirestoreCollectionsMap[FirestoreCollectionsNames],
  DocumentIdFieldPath = never
> =
  | {
      [DocProp in keyof Doc & string]:
        | [DocProp, "==" | "!=" | "<" | "<=" | ">" | ">=", Doc[DocProp]]
        | [DocProp, "in" | "not-in", Doc[DocProp][]]
        | [
            DocProp,
            "array-contains",
            Doc[DocProp] extends readonly (infer PropItemValue)[]
              ? PropItemValue
              : never
          ]
        | [
            DocProp,
            "array-contains-any",
            Doc[DocProp] extends readonly (infer PropItemValue)[]
              ? PropItemValue[]
              : never
          ]
    }[keyof Doc & string]
  | [DocumentIdFieldPath, "==" | "!=", string]
  | [DocumentIdFieldPath, "in" | "not-in", string[]]

export type SearchPayload<
  CollectionId extends FirestoreCollectionsNames,
  DocumentIdFieldPath = never
> = {
  collectionId: CollectionId
  filters?: SearchFilter<
    FirestoreCollectionsMap[CollectionId],
    DocumentIdFieldPath
  >[]
  cap?: number
  order?: {
    field: keyof FirestoreCollectionsMap[CollectionId] & string
    direction: "asc" | "desc"
  }
}

export type SearchPayloads = {
  [CollectionId in FirestoreCollectionsNames]: SearchPayload<CollectionId>
}[FirestoreCollectionsNames]

export type FileEntityType = DefectType

export type FileUploadQuery = {
  uploadType: FileEntityType
  resourceId: string
}

export type FileUploadResponse = {
  filePath: string
}

export type FileDownloadQuery = {
  filePath: string
}

export type ResolveFaultParams = {
  faultId: string
}

export type ResolveIncidentParams = {
  incidentId: string
}

export type ResolveDefectResponse = {
  resolutionTimestamp: number
  resolutionUser: Pick<User, "firstName" | "lastName">
  message: string
}

export type RegisterUserResponse = {
  authToken: string
}

export type ReiniviteUserPayload = Pick<User, "uid">

export type CreateUserResponse = {
  user: User
}

export type DeleteUserQueryParams = Pick<User, "uid">

export type GetUsersResponse = {
  users: User[]
}

export type GetUsersMeResponse = Pick<
  AuthUser,
  "uid" | "email" | "firstName" | "lastName" | "role"
>

type UserOption = Pick<DocWithID<UserDoc>, "id" | "firstName" | "lastName">

export type GetUsersOptionsResponse = UserOption[]

export type UserActiveStateUpdatePayload = Pick<User, "uid" | "isActive">

export type GetCarsResponse = DocWithID<CarDoc>[]

type CarOption = Pick<DocWithID<CarDoc>, "id" | "council" | "isRental">

export type GetCarsOptionsResponse = CarOption[]

export type ReportsConfigCategoryParams = {
  category: ReportsQuestionsCategory
}

export type GetReportsConfigResponse = ReportsQuestionsDoc

export type ChecksIdParams = {
  id: string
}

export type GetCheckResponse = FullCheck

type FilterSchema =
  | { type: "select"; options?: readonly string[] }
  | { type: "date" }
  | { type: "toggle" }

export type FiltersSchema = Record<string, FilterSchema>

export type FilterOption<Filter> = Filter extends {
  options: readonly (infer Option)[]
}
  ? Option
  : string

type FilterValues<Filter> = {
  select: FilterOption<Filter>[]
  date: number
  toggle: true
}

export type FiltersQuery<Schema extends FiltersSchema> = {
  [Name in keyof Schema]?: FilterValues<Schema[Name]>[Schema[Name]["type"]]
}

export type GetChecksQuery = FiltersQuery<typeof checksFilters> & {
  cursor?: CheckDoc["creationTimestamp"]
}

type CheckListItem = Omit<DocWithID<CheckDoc>, "answers">

export type GetChecksResponse = {
  data: CheckListItem[]
  nextCursor: CheckDoc["creationTimestamp"] | null
}

export type UpdateReportsConfigPayload = ReportsQuestionsDoc

export type ExportableResources = Extract<FirestoreCollectionsNames, "checks">

export type ExportParams = {
  resourceId: ExportableResources
}

export type ExportPayload<Resource extends ExportableResources> = Omit<
  SearchPayload<Resource, "__name__">,
  "collectionId"
>
