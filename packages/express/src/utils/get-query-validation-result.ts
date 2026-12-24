import type { FirestoreFilter } from "@/backend/firebase/utils"
import type {
  FirestoreCollectionsMap,
  FirestoreCollectionsNames
} from "@/globals/firestore/firestore.model"
import type { SearchFilter } from "@/globals/requests/requests.model"

type FirestoreDoc = FirestoreCollectionsMap[FirestoreCollectionsNames]

type SelectParam<Field = string, Value = string> = {
  type: "select"
  field: Field
  options?: readonly Value[]
}

type DateParam<Field = string> = {
  type: "date"
  field: Field
  operator: ">=" | "<="
}

type ToggleParam<Filter = FirestoreFilter> = {
  type: "toggle"
  filter: Filter
}

type Param = SelectParam | DateParam | ToggleParam

type FieldsOfType<Doc, Value> = {
  [Field in keyof Doc & string]: Doc[Field] extends Value ? Field : never
}[keyof Doc & string]

type SelectParamConfig<Doc, Value> = string extends Value
  ? Omit<SelectParam<FieldsOfType<Doc, Value>>, "options">
  : Required<SelectParam<FieldsOfType<Doc, Value>, Value>>

type SingleParamConfig<Doc extends FirestoreDoc, Value> = Value extends true
  ? ToggleParam<SearchFilter<Doc>>
  : DateParam<FieldsOfType<Doc, Value>>

type ParamConfig<Doc extends FirestoreDoc, Value> = Value extends (infer Item)[]
  ? SelectParamConfig<Doc, Item>
  : SingleParamConfig<Doc, Value>

export type QueryConfig<Query, Doc extends FirestoreDoc> = {
  [Name in Exclude<keyof Query, "cursor">]: ParamConfig<
    Doc,
    NonNullable<Query[Name]>
  >
}

const timestampPattern = /^\d+$/

const isTimestamp = (value: unknown): value is string =>
  typeof value === "string" && timestampPattern.test(value)

type GetParamFilterProps = {
  value: unknown
  param: Param
}
const getParamFilter = ({
  value,
  param
}: GetParamFilterProps): FirestoreFilter | null => {
  if (param.type === "toggle") {
    return value === "true" ? param.filter : null
  }

  if (param.type === "date") {
    return isTimestamp(value)
      ? [param.field, param.operator, Number(value)]
      : null
  }

  const { field, options } = param
  const values = [value].flat()
  const areValuesValid = values.every(
    item => typeof item === "string" && (!options || options.includes(item))
  )

  return areValuesValid ? [field, "in", values] : null
}

type GetQueryValidationResultProps<Query, Doc extends FirestoreDoc> = {
  query: Record<string, unknown>
  config: QueryConfig<Query, Doc> & Record<string, Param>
}

export const getQueryValidationResult = <Query, Doc extends FirestoreDoc>({
  query: { cursor, ...query },
  config
}: GetQueryValidationResultProps<Query, Doc>) => {
  if (cursor !== undefined && !isTimestamp(cursor)) {
    return { error: "Invalid cursor", filters: null }
  }

  const filters: FirestoreFilter[] = []

  for (const [name, param] of Object.entries<Param>(config)) {
    const value = query[name]

    if (value === undefined) {
      continue
    }

    const filter = getParamFilter({ value, param })

    if (!filter) {
      return { error: `Invalid ${name}`, filters: null }
    }

    filters.push(filter)
  }

  return {
    error: null,
    filters: filters as SearchFilter<Doc>[],
    cursor: cursor === undefined ? undefined : Number(cursor)
  }
}
