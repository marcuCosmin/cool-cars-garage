import { type Query, type WhereFilterOp } from "firebase-admin/firestore"
import { type FirebaseError } from "firebase-admin"

import { firestoreDisjunctionsLimit } from "../../globals/firestore/firestore.const"

import type {
  DocWithID,
  FirestoreCollectionsMap,
  FirestoreCollectionsNames
} from "../../globals/firestore/firestore.model"

import { firebaseAuth, firestore } from "./config"

type GetFirestoreDocProps<
  CollectionName extends FirestoreCollectionsNames,
  IncludeId extends boolean
> = {
  collection: CollectionName
  docId: string
  includeId?: IncludeId
}

type GetFirestoreDocsReturnType<
  CollectionName extends FirestoreCollectionsNames,
  IncludeId extends boolean
> = IncludeId extends true
  ? DocWithID<FirestoreCollectionsMap[CollectionName]>
  : FirestoreCollectionsMap[CollectionName]

export const getFirestoreDoc = async <
  CollectionName extends FirestoreCollectionsNames,
  IncludeId extends boolean = true
>({
  collection,
  docId,
  includeId = true as IncludeId
}: GetFirestoreDocProps<
  CollectionName,
  IncludeId
>): Promise<GetFirestoreDocsReturnType<CollectionName, IncludeId> | null> => {
  const docRef = firestore.collection(collection).doc(docId)
  const docSnapshot = await docRef.get()

  if (!docSnapshot.exists) {
    return null
  }

  const data = docSnapshot.data()

  if (!includeId) {
    return data as GetFirestoreDocsReturnType<CollectionName, IncludeId>
  }

  return { id: docSnapshot.id, ...data } as DocWithID<
    FirestoreCollectionsMap[CollectionName]
  >
}

//eslint-disable-next-line @typescript-eslint/no-explicit-any
export type FirestoreFilter = [string, WhereFilterOp, any]

// Firestore counts a query's disjunctions as the product of its `in` sizes, so
// the smaller lists stay whole and the larger ones are split to fit the limit.
const splitInFilters = (filters: FirestoreFilter[]) => {
  const inFilters = filters
    .filter(([, operator]) => operator === "in")
    .sort(([, , valuesA], [, , valuesB]) => valuesA.length - valuesB.length)

  let queries = [filters.filter(([, operator]) => operator !== "in")]
  let disjunctionsLeft = firestoreDisjunctionsLimit

  for (const [field, operator, values] of inFilters) {
    const uniqueValues = [...new Set(values)]
    const chunkSize = Math.min(uniqueValues.length, disjunctionsLeft)
    const chunks = Array.from(
      { length: Math.ceil(uniqueValues.length / chunkSize) },
      (_, index) =>
        uniqueValues.slice(index * chunkSize, (index + 1) * chunkSize)
    )

    disjunctionsLeft = Math.floor(disjunctionsLeft / chunkSize)
    queries = queries.flatMap(query =>
      chunks.map((chunk): FirestoreFilter[] => [
        ...query,
        [field, operator, chunk]
      ])
    )
  }

  return queries
}

type GetFirestoreDocsProps<T extends FirestoreCollectionsNames> =
  | {
      collection: T
      queries?: FirestoreFilter[]
      limit?: number
      orderBy?: {
        field: string
        direction: "asc" | "desc"
        startAfter?: number
      }
    }
  | {
      collection: T
      ids: string[]
    }

export const getFirestoreDocs = async <T extends FirestoreCollectionsNames>(
  props: GetFirestoreDocsProps<T>
) => {
  if ("ids" in props) {
    const { collection, ids } = props

    if (!ids.length) {
      return [] as DocWithID<FirestoreCollectionsMap[T]>[]
    }

    const docRefs = ids.map(id => firestore.collection(collection).doc(id))
    const docSnapshots = await firestore.getAll(...docRefs)

    const docs = docSnapshots.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as DocWithID<FirestoreCollectionsMap[T]>[]

    return docs
  }

  const { collection, queries = [], limit, orderBy } = props

  const snapshots = await Promise.all(
    splitInFilters(queries).map(filters => {
      let query: Query = firestore.collection(collection)

      filters.forEach(([field, operator, value]) => {
        query = query.where(field, operator, value)
      })

      if (limit) {
        query = query.limit(limit)
      }

      if (orderBy) {
        query = query.orderBy(orderBy.field, orderBy.direction)
      }

      if (orderBy?.startAfter !== undefined) {
        query = query.startAfter(orderBy.startAfter)
      }

      return query.get()
    })
  )

  const docs = snapshots.flatMap(snapshot => snapshot.docs)

  if (snapshots.length > 1 && orderBy) {
    const { field, direction } = orderBy
    const isAscending = direction === "asc"

    docs.sort((docA, docB) => {
      const valueA = docA.get(field)
      const valueB = docB.get(field)

      if (valueA === valueB) {
        return 0
      }

      const isAfter = valueA > valueB

      return isAfter === isAscending ? 1 : -1
    })
  }

  const data = docs.slice(0, limit).map(doc => ({ id: doc.id, ...doc.data() }))

  return data as DocWithID<FirestoreCollectionsMap[T]>[]
}

type UpdateFirestoreDocProps<CollectionName extends FirestoreCollectionsNames> =
  {
    collection: CollectionName
    docId: string
    data: Partial<FirestoreCollectionsMap[CollectionName]>
  }

export const updateFirestoreDoc = async <
  CollectionName extends FirestoreCollectionsNames
>({
  collection,
  docId,
  data
}: UpdateFirestoreDocProps<CollectionName>) => {
  await firestore.collection(collection).doc(docId).update(data)
}

export const getUserEmail = async (uid: string) => {
  try {
    const [invitation] = await getFirestoreDocs({
      collection: "invitations",
      queries: [["uid", "==", uid]]
    })

    if (invitation) {
      return invitation.email
    }
    const authUser = await firebaseAuth.getUser(uid)

    return authUser.email
  } catch {
    return null
  }
}

export const isAuthEmail = async (email: string) => {
  try {
    await firebaseAuth.getUserByEmail(email)

    return true
  } catch {
    return false
  }
}

export const getAuthUser = async (uid: string) => {
  try {
    const user = await firebaseAuth.getUser(uid)
    return user
  } catch {
    return null
  }
}

export const deleteUser = async (uid: string) => {
  const userRef = firestore.collection("users").doc(uid)

  await firestore.recursiveDelete(userRef)
  try {
    await firebaseAuth.deleteUser(uid)
  } catch (error) {
    if ((error as FirebaseError).code === "auth/user-not-found") {
      return
    }

    throw error
  }
}

export const getNotificationPhoneNumbers = async (notificationType: string) => {
  const phoneNumbersDocs = await getFirestoreDocs({
    collection: "phone-numbers",
    queries: [["notifications", "array-contains", notificationType]]
  })

  const phoneNumbers = phoneNumbersDocs.map(doc => doc.value)

  return phoneNumbers
}
