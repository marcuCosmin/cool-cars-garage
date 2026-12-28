import type {
  councils,
  reportsNotificationTypes,
  reportsQuestionsCategories,
  reportsQuestionsSections,
  taxiCouncils
} from "./firestore.const"

type TaxiCouncil = (typeof taxiCouncils)[number]

type Council = (typeof councils)[number]

export type DriverDVLAData = {
  lastName: string
  firstName: string
  drivingLicenceNumber: string
  birthTimestamp: number
  penaltyPoints: number
  cpcs: {
    lgvExpiryTimestamp?: number
    pcvExpiryTimestamp?: number
  }[]
  licenceType: "Full" | "Provisional"
  licenceStatus: "Valid" | "Disqualified"
  tachoCards: {
    cardNumber: string
    cardExpiryTimestamp: number
  }[]
  entitlements: {
    categoryCode: string
    categoryLegalLiteral: string
    categoryType: "Full" | "Provisional"
    activationTimestamp: number
    expiryTimestamp: number
  }[]
}

export type DriverData = DriverDVLAData & {
  dbsUpdate: boolean
  badgeNumber?: string
  badgeExpirationTimestamp?: number
  badgeAuthority?: TaxiCouncil
  isTaxiDriver: boolean
  isPSVDriver: boolean
}

type InvitableUserProps = {
  invitationPending?: true
}

type AdminProps = InvitableUserProps & {
  role: "admin"
}

type ManagerProps = InvitableUserProps & {
  role: "manager"
}

type DriverProps = DriverData &
  InvitableUserProps & {
    role: "driver"
  }

type MechanicProps = {
  role: "mechanic"
}

type UserBaseProps = {
  firstName: string
  lastName: string
  creationTimestamp: number
}

export type UserDoc = UserBaseProps &
  (DriverProps | ManagerProps | AdminProps | MechanicProps)

type UserAccountProps = {
  uid: string
  email: string
  isActive: boolean
}

export type AdminUser = UserBaseProps & AdminProps & UserAccountProps

export type ManagerUser = UserBaseProps & ManagerProps & UserAccountProps

export type DriverUser = UserBaseProps & DriverProps & UserAccountProps

export type MechanicUser = UserBaseProps &
  MechanicProps &
  Omit<UserAccountProps, "email">

export type AuthUser = AdminUser | ManagerUser | DriverUser

export type User = AuthUser | MechanicUser

export type InvitationDoc = Pick<AuthUser, "email" | "role" | "uid"> & {
  creationTimestamp: number
  isActive: boolean
}

export type DocWithID<T> = T & { id: string }

export type ReportsQuestionsSection = (typeof reportsQuestionsSections)[number]

export type ReportsQuestionsCategory =
  (typeof reportsQuestionsCategories)[number]

export type CheckAnswerValue = boolean | "not-applicable"

export type CheckAnswer = {
  label: string
  section: ReportsQuestionsSection
  value: CheckAnswerValue
  details?: string
  isBlocking?: boolean
}

type CheckOdoReading = {
  unit: "km" | "miles"
  value: string
}

export type CheckDoc = {
  council: Council
  carId: string
  creationTimestamp: number
  startTimestamp: number
  endTimestamp: number
  driverId: string
  odoReading: CheckOdoReading
  answers: CheckAnswer[]
  faultsCount?: number
  hasUnresolvedFaults?: boolean
  incidentsCount?: number
  hasUnresolvedIncidents?: boolean
}

type ReportsIssueStatus = "pending" | "resolved"

export type DefectResolutionProps = {
  resolutionTimestamp?: number
  resolutionUserId?: string
  resolutionNotes?: string
  resolutionFileUrl?: string
}

export type FaultDoc = DefectResolutionProps & {
  question: string
  details: string
  driverId: string
  status: ReportsIssueStatus
  checkId: string
  creationTimestamp: number
  carId: string
  isBlocking?: boolean
}

export type IncidentDoc = DefectResolutionProps & {
  description: string
  driverId: string
  creationTimestamp: number
  status: ReportsIssueStatus
  checkId: string
}

export type CarCheckpoints = {
  motExpiryTimestamp: number
  roadTaxExpiryTimestamp: number
  insuranceExpiryTimestamp: number
  safetyChecksExpiryTimestamp?: number
  tachographExpiryTimestamp?: number
  wheelChairLiftExpiryTimestamp?: number
  plateNumberExpiryTimestamp?: number
  cornwallMotExpiryTimestamp?: number
}

export type CarDoc = CarCheckpoints & {
  make: string
  motStatus?: string
  roadTaxStatus: "Not Taxed for on Road Use" | "SORN" | "Taxed" | "Untaxed"
  color: string
  fuelType: string
  co2Emissions?: number
  engineCapacity: number
  lastIssuedV5CTimestamp: number
  isOffRoad: boolean
  council: Council
  hasOutstandingRecall: boolean
  isRental: boolean
  plateNumber?: string
  type: string
  driverId?: string
}

export type NotificationConfigDoc = {
  checks: true
}

export type PhoneNumberDoc = {
  value: string
  label: string
  notifications: string[]
}

export type ReportsQuestion = {
  label: string
  section: ReportsQuestionsSection
  showNotApplicable?: boolean
  isBlocking?: boolean
}

export type ReportsQuestionsDoc = {
  questions: ReportsQuestion[]
}

export type SimplifiedUser = DocWithID<Pick<UserDoc, "firstName" | "lastName">>

export type DefectType = Extract<
  keyof FirestoreCollectionsMap,
  "faults" | "incidents"
>

export type FullDefect<DefectDoc extends FaultDoc | IncidentDoc> = Omit<
  DefectDoc,
  "driverId" | "resolutionUserId"
> & {
  driver: SimplifiedUser
  resolutionUser?: SimplifiedUser
}

export type CheckWithDriver = Omit<DocWithID<CheckDoc>, "driverId"> & {
  driver: SimplifiedUser
}

export type FullCheck = CheckWithDriver & {
  faults: DocWithID<FullDefect<FaultDoc>>[]
  incidents: DocWithID<FullDefect<IncidentDoc>>[]
}

type JobSkipTimestamp =
  | {
      type: "single"
      timestamp: number
    }
  | {
      type: "range"
      startTimestamp: number
      endTimestamp: number
    }

export type JobDoc = {
  lastRunTimestamp?: number
  interval: Partial<{
    years: number
    months: number
    weeks: number
    days: number
    hours: number
  }>
  daysOfWeek?: number[]
  runHour?: number
  skipTimestamps?: JobSkipTimestamp[]
  concurrencyPreventionJobs?: string[]
}

type RoutePerson = {
  name: string
  address: string
}

export type RouteDoc = {
  school: string
  passengerAssistant: RoutePerson
  children: RoutePerson[]
  carId: string
  council: Council
  estimatedMilesPerDay: number
}

export type ReportsNotificationDoc = {
  creationTimestamp: number
  viewed: boolean
  carId: string
  bulkCount?: number
  type: (typeof reportsNotificationTypes)[number]
  reference: {
    id: string
    path: "check" | "incident"
  }
}

export type FirestoreCollectionsMap = {
  "cars": CarDoc
  "checks": CheckDoc
  "faults": FaultDoc
  "incidents": IncidentDoc
  "invitations": InvitationDoc
  "phone-numbers": PhoneNumberDoc
  "reports-config": ReportsQuestionsDoc
  "users": UserDoc
  "jobs": JobDoc
  [path: `users/${string}/notifications`]: ReportsNotificationDoc
}

export type FirestoreCollectionsNames = keyof FirestoreCollectionsMap

export type CollectionsWithCreationTimestamp = {
  [Collection in FirestoreCollectionsNames]: FirestoreCollectionsMap[Collection] extends {
    creationTimestamp: number
  }
    ? Collection
    : never
}[FirestoreCollectionsNames]
