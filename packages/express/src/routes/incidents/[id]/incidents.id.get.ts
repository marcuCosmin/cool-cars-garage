import { getFirestoreDoc } from "@/backend/firebase/utils"
import type {
  DocWithID,
  IncidentDoc
} from "@/globals/firestore/firestore.model"

import type { Request, Response } from "@/models"
import { hasOwnership } from "@/utils/has-ownership"

type IncidentsIdParams = {
  id: string
}

export const handleIncidentsIdGet = async (
  req: Request<IncidentsIdParams>,
  res: Response<DocWithID<IncidentDoc>>
) => {
  const incident = await getFirestoreDoc({
    collection: "incidents",
    docId: req.params.id
  })

  if (!incident) {
    res.status(404).json({ error: "Incident not found" })

    return
  }

  const { authorizedUser } = req

  if (
    !authorizedUser ||
    !hasOwnership({
      resource: incident,
      user: authorizedUser,
      ownerField: "driverId"
    })
  ) {
    res.status(403).json({ error: "You can't access this incident" })

    return
  }

  res.status(200).json(incident)
}
