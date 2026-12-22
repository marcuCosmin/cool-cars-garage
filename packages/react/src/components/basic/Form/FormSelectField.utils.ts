import type { UserDoc } from "@/globals/firestore/firestore.model"
import type { GetUsersOptionsResponse } from "@/globals/requests/requests.model"

import { getUsersOptions } from "@/api/api.utils"

type SelectOptionsSources = {
  users: {
    declaration: {
      collectionId: "users"
      filters?: ["role", "==", UserDoc["role"]][]
    }
    option: GetUsersOptionsResponse[number]
  }
}

export type SelectOptionsCollection = keyof SelectOptionsSources

export type SelectOptionsDeclaration<
  Collection extends SelectOptionsCollection
> = SelectOptionsSources[Collection]["declaration"]

export type SelectOption<Collection extends SelectOptionsCollection> =
  SelectOptionsSources[Collection]["option"]

const selectOptionsFetchers: {
  [Collection in SelectOptionsCollection]: (
    declaration: SelectOptionsDeclaration<Collection>
  ) => Promise<SelectOption<Collection>[]>
} = {
  users: ({ filters }) => getUsersOptions(filters?.[0]?.[2])
}

export const fetchSelectOptions = <Collection extends SelectOptionsCollection>(
  declaration: SelectOptionsDeclaration<Collection> & {
    collectionId: Collection
  }
) => selectOptionsFetchers[declaration.collectionId](declaration)
