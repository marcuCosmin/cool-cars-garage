import { Router } from "express"
import cors from "cors"

import { handleFaultsIdPatch } from "@/routes/faults/[id]/faults.id.patch"
import { handleIncidentsPost } from "@/routes/incidents/incidents.post"
import { handleIncidentsIdPatch } from "@/routes/incidents/[id]/incidents.id.patch"

import { handleCarsGet } from "./cars.get"
import { handleCarsOptionsGet } from "./options/cars.options.get"

export const carsRouter = Router()

carsRouter.options("/options", cors())
carsRouter.get("/options", cors(), handleCarsOptionsGet)

carsRouter.options("/", cors({ origin: process.env.ALLOWED_ORIGIN }))
carsRouter.get("/", cors({ origin: process.env.ALLOWED_ORIGIN }), handleCarsGet)

// Old paths, kept until every client uses /incidents and /faults
carsRouter.options("/incidents", cors())
carsRouter.post("/incidents", cors(), handleIncidentsPost)

carsRouter.options("/faults/:id", cors({ origin: process.env.ALLOWED_ORIGIN }))
carsRouter.patch(
  "/faults/:id",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleFaultsIdPatch
)

carsRouter.options(
  "/incidents/:id",
  cors({ origin: process.env.ALLOWED_ORIGIN })
)
carsRouter.patch(
  "/incidents/:id",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleIncidentsIdPatch
)
