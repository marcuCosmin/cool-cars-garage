import {
  type CollectionReference,
  type Query,
  type WhereFilterOp
} from "firebase-admin/firestore"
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

type GetFirestoreDocsProps<T extends FirestoreCollectionsNames> =
  | {
      collection: T
      //eslint-disable-next-line @typescript-eslint/no-explicit-any
      queries?: [string, WhereFilterOp, any][]
      limit?: number
      orderBy?: { field: string; direction: "asc" | "desc" }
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

  const { collection, queries, limit, orderBy } = props

  let collectionRef: CollectionReference | Query =
    firestore.collection(collection)

  queries?.forEach(([field, operator, value]) => {
    collectionRef = collectionRef.where(field, operator, value)
  })

  if (limit) {
    collectionRef = collectionRef.limit(limit)
  }

  if (orderBy) {
    collectionRef = collectionRef.orderBy(orderBy.field, orderBy.direction)
  }

  const snapshot = await collectionRef.get()

  if (snapshot.empty) {
    return [] as DocWithID<FirestoreCollectionsMap[T]>[]
  }

  const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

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

type ChunkableSearchFilter<Doc> =
  | {
      [DocProp in keyof Doc & string]: [DocProp, "in", Doc[DocProp][]]
    }[keyof Doc & string]
  | {
      [DocProp in keyof Doc & string]: [
        DocProp,
        "array-contains-any",
        Doc[DocProp] extends readonly (infer PropItemValue)[]
          ? PropItemValue[]
          : never
      ]
    }[keyof Doc & string]

type GetChunkedFirestoreDocsProps<
  CollectionName extends FirestoreCollectionsNames
> = {
  collection: CollectionName
  filter: ChunkableSearchFilter<FirestoreCollectionsMap[CollectionName]>
}

export const getChunkedFirestoreDocs = async <
  CollectionName extends FirestoreCollectionsNames
>({
  collection,
  filter
}: GetChunkedFirestoreDocsProps<CollectionName>) => {
  const [field, operator, values] = filter

  const chunks: (typeof values)[] = []

  for (let i = 0; i < values.length; i += firestoreDisjunctionsLimit) {
    const chunk = values.slice(
      i,
      i + firestoreDisjunctionsLimit
    ) as typeof values

    chunks.push(chunk)
  }

  const results = await Promise.all(
    chunks.map(chunk =>
      getFirestoreDocs({ collection, queries: [[field, operator, chunk]] })
    )
  )

  return results.flat()
}
