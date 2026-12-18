import { getFirestoreDocs } from "@/backend/firebase/utils"
import type {
  CheckDoc,
  DefectType,
  DocWithID,
  FaultDoc,
  FirestoreCollectionsMap,
  FullCheck,
  FullDefect,
  IncidentDoc,
  SimplifiedUser
} from "@/globals/firestore/firestore.model"

type GetDefectsProps<DefectCollectionId extends DefectType> = {
  check: DocWithID<CheckDoc>
  defectType: DefectCollectionId
}

const getDefects = async <DefectCollectionId extends DefectType>({
  check,
  defectType
}: GetDefectsProps<DefectCollectionId>): Promise<
  DocWithID<FirestoreCollectionsMap[DefectCollectionId]>[]
> => {
  const defectCountField = `${defectType}Count` as keyof CheckDoc

  const hasDefects = !!check[defectCountField]

  if (!hasDefects) {
    return []
  }

  const defects = await getFirestoreDocs({
    collection: defectType,
    queries: [["checkId", "==", check.id]]
  })

  return defects
}

export const getSimplifiedUsersMap = async (usersIds: string[]) => {
  const uniqueUsersIds = Array.from(new Set(usersIds))

  const users = await getFirestoreDocs({
    collection: "users",
    ids: uniqueUsersIds
  })

  return new Map<string, SimplifiedUser>(
    users.flatMap(({ id, firstName, lastName }) =>
      firstName && lastName ? [[id, { id, firstName, lastName }] as const] : []
    )
  )
}

type GetSimplifiedUserProps = {
  usersMap: Map<string, SimplifiedUser>
  userId: string
}

export const getSimplifiedUser = ({
  usersMap,
  userId
}: GetSimplifiedUserProps): SimplifiedUser =>
  usersMap.get(userId) ?? { id: userId, firstName: "Unknown", lastName: "user" }

type BuildFullDefectsProps<Defect extends FaultDoc | IncidentDoc> = {
  defects: DocWithID<Defect>[]
  usersMap: Map<string, SimplifiedUser>
}

export const buildFullDefects = <Defect extends FaultDoc | IncidentDoc>({
  defects,
  usersMap
}: BuildFullDefectsProps<Defect>): DocWithID<FullDefect<Defect>>[] =>
  defects.map(({ driverId, resolutionUserId, ...defect }) => ({
    ...defect,
    driver: getSimplifiedUser({ usersMap, userId: driverId }),
    resolutionUser: resolutionUserId
      ? getSimplifiedUser({ usersMap, userId: resolutionUserId })
      : undefined
  })) as DocWithID<FullDefect<Defect>>[]

export const buildFullCheck = async (check: DocWithID<CheckDoc>) => {
  const [faults, incidents] = await Promise.all([
    getDefects({ check, defectType: "faults" }),
    getDefects({ check, defectType: "incidents" })
  ])

  const { id, driverId, ...remainingCheck } = check

  const defectsUsersIds = [...faults, ...incidents].flatMap(defect =>
    [defect.driverId, defect.resolutionUserId].filter(
      (userId): userId is string => !!userId
    )
  )

  const usersMap = await getSimplifiedUsersMap([driverId, ...defectsUsersIds])

  const fullCheck: FullCheck = {
    ...remainingCheck,
    id,
    driver: getSimplifiedUser({ usersMap, userId: driverId }),
    faults: buildFullDefects({ defects: faults, usersMap }),
    incidents: buildFullDefects({ defects: incidents, usersMap })
  }

  return fullCheck
}
