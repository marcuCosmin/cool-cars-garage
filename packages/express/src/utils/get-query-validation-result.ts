import type { FirestoreFilter } from "@/backend/firebase/utils"
import type {
  FirestoreCollectionsMap,
  FirestoreCollectionsNames
} from "@/globals/firestore/firestore.model"
import type {
  FilterOption,
  FiltersSchema,
  SearchFilter
} from "@/globals/requests/requests.model"

type FirestoreDoc = FirestoreCollectionsMap[FirestoreCollectionsNames]

type SelectParam<Field = string> = {
  type: "select"
  field: Field
  options?: readonly string[]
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
  [Field in keyof Doc & string]: [Doc[Field], Value] extends [Value, Doc[Field]]
    ? Field
    : never
}[keyof Doc & string]

type ParamsByType<Doc extends FirestoreDoc, Filter> = {
  select: SelectParam<FieldsOfType<Doc, FilterOption<Filter>>>
  date: DateParam<FieldsOfType<Doc, number>>
  toggle: ToggleParam<SearchFilter<Doc>>
}

export type QueryConfig<
  Schema extends FiltersSchema,
  Doc extends FirestoreDoc
> = {
  [Name in keyof Schema]: Omit<
    ParamsByType<Doc, Schema[Name]>[Schema[Name]["type"]],
    "type" | "options"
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

type GetQueryValidationResultProps<
  Schema extends FiltersSchema,
  Doc extends FirestoreDoc
> = {
  query: Record<string, unknown>
  schema: Schema
  config: QueryConfig<Schema, Doc>
}

export const getQueryValidationResult = <
  Schema extends FiltersSchema,
  Doc extends FirestoreDoc
>({
  query: { cursor, ...query },
  schema,
  config
}: GetQueryValidationResultProps<Schema, Doc>) => {
  if (cursor !== undefined && !isTimestamp(cursor)) {
    return { error: "Invalid cursor", filters: null }
  }

  const filters: FirestoreFilter[] = []

  for (const [name, filterSchema] of Object.entries(schema)) {
    const value = query[name]

    if (value === undefined) {
      continue
    }

    const param = { ...filterSchema, ...config[name] } as Param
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
