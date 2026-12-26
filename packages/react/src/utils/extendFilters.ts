import type { FiltersSchema } from "@/globals/requests/requests.model"

import type { FiltersConfig } from "@/components/core/DataView/DataView.model"

type AdditionalFiltersProps<Schema extends FiltersSchema> = {
  [Param in keyof Schema]: Omit<
    Extract<
      FiltersConfig<Schema, true>[number],
      { type: Schema[Param]["type"] }
    >,
    "param" | keyof Schema[Param]
  >
}

type ExtendFiltersProps<Schema extends FiltersSchema> = {
  filtersSchema: Schema
  additionalFiltersProps: AdditionalFiltersProps<Schema>
}

export const extendFilters = <Schema extends FiltersSchema>({
  filtersSchema,
  additionalFiltersProps
}: ExtendFiltersProps<Schema>) =>
  Object.entries(filtersSchema).map(([param, filter]) => {
    const extendedFilter = {
      param,
      ...filter,
      ...additionalFiltersProps[param]
    }

    if (filter.type !== "select" || !filter.options) {
      return extendedFilter
    }

    const options = filter.options.map(option => ({
      label: option,
      value: option
    }))

    return { ...extendedFilter, options }
  }) as FiltersConfig<Schema, true>
