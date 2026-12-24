import { getFirestoreDocs } from "@/backend/firebase/utils"
import type {
  CollectionsWithCreationTimestamp,
  FirestoreCollectionsMap
} from "@/globals/firestore/firestore.model"
import type { SearchFilter } from "@/globals/requests/requests.model"

type GetFirestoreDocsPageProps<
  Collection extends CollectionsWithCreationTimestamp
> = {
  collection: Collection
  filters: SearchFilter<FirestoreCollectionsMap[Collection]>[]
  pageSize: number
  cursor?: number
}

export const getFirestoreDocsPage = async <
  Collection extends CollectionsWithCreationTimestamp
>({
  collection,
  filters,
  pageSize,
  cursor
}: GetFirestoreDocsPageProps<Collection>) => {
  const docs = await getFirestoreDocs({
    collection,
    queries: filters,
    limit: pageSize + 1,
    orderBy: {
      field: "creationTimestamp",
      direction: "desc",
      startAfter: cursor
    }
  })

  if (docs.length <= pageSize) {
    return { docs, nextCursor: null }
  }

  const page = docs.slice(0, pageSize)
  const { creationTimestamp: nextCursor } = page[page.length - 1]

  return { docs: page, nextCursor }
}
