import { type Response } from "express"

import { FieldValue } from "firebase-admin/firestore"

import { firestore } from "@/backend/firebase/config"
import {
  getFirestoreDoc,
  getNotificationPhoneNumbers
} from "@/backend/firebase/utils"
import { getCurrentTimestamp } from "@/backend/utils/get-current-timestamp"

import { sendWappMessages } from "@/backend/utils/send-wapp-messages"

import type { Request } from "@/models"

import type { AuthUser, UserDoc } from "@/globals/firestore/firestore.model"
import { createReportsNotification } from "@/utils/create-reports-notification"
import { hasOwnership } from "@/utils/has-ownership"

type ReqBody = {
  carId: string
  description: string
  checkId: string
}

export const handleIncidentsPost = async (
  req: Request<undefined, undefined, ReqBody>,
  res: Response
) => {
  const user = req.authorizedUser as AuthUser
  const { uid } = user
  const { carId, description, checkId } = req.body

  if (!carId || !description?.trim() || !checkId) {
    res.status(400).json({
      error: "Invalid request body"
    })

    return
  }

  if (description.length > 500) {
    res.status(400).json({
      error: "The incident description must be less than 500 characters"
    })

    return
  }

  const car = await getFirestoreDoc({
    collection: "cars",
    docId: carId
  })

  if (!car) {
    res.status(400).json({ error: "Invalid car ID" })
    return
  }

  const check = await getFirestoreDoc({
    collection: "checks",
    docId: checkId
  })

  if (!check) {
    res.status(404).json({ error: "Check not found" })
    return
  }

  if (!hasOwnership({ resource: check, user, ownerField: "driverId" })) {
    res
      .status(403)
      .json({ error: "You can't report an incident on this check" })
    return
  }

  if (check.carId !== carId) {
    res.status(400).json({ error: "The check doesn't belong to this car" })
    return
  }

  const checksRef = firestore.collection("checks")
  await checksRef.doc(checkId).update({
    hasUnresolvedIncidents: true,
    incidentsCount: FieldValue.increment(1)
  })

  const incidentsRef = firestore.collection("incidents")
  const createdIncident = await incidentsRef.add({
    description,
    driverId: uid,
    creationTimestamp: getCurrentTimestamp(),
    status: "pending",
    checkId
  })

  await createReportsNotification({
    carId,
    uid,
    viewed: true,
    type: "incident",
    reference: {
      id: createdIncident.id,
      path: "incident"
    }
  })

  const phoneNumbers = await getNotificationPhoneNumbers("incident-reported")
  const { firstName, lastName } = (await getFirestoreDoc({
    collection: "users",
    docId: uid
  })) as UserDoc

  await sendWappMessages({
    phoneNumbers,
    template: {
      type: "incident_reported",
      params: {
        driver_name: `${firstName} ${lastName}`,
        car_reg_number: carId
      },
      check_id: checkId
    }
  })

  res.status(200).json({
    message: "Incident reported successfully"
  })
}
