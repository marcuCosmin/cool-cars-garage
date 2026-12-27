import { firestore } from "@/backend/firebase/config"

import { getCurrentTimestamp } from "@/backend/utils/get-current-timestamp"
import type { ReportsNotificationDoc } from "@/globals/firestore/firestore.model"

type CreateReportsNotificationProps = Pick<
  ReportsNotificationDoc,
  "carId" | "reference" | "type" | "bulkCount"
> & {
  uid: string
  viewed?: boolean
}

export const createReportsNotification = async ({
  uid,
  carId,
  viewed = false,
  reference,
  bulkCount,
  type
}: CreateReportsNotificationProps) => {
  const notificationsRef = firestore
    .collection("users")
    .doc(uid)
    .collection("notifications")

  const creationTimestamp = getCurrentTimestamp()

  const notification: ReportsNotificationDoc = {
    carId,
    creationTimestamp,
    viewed,
    type,
    reference
  }

  if (bulkCount) {
    notification.bulkCount = bulkCount
  }

  await notificationsRef.add(notification)
}
