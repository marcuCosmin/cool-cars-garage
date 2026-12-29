import { Router } from "express"
import cors from "cors"

import { handleIncidentsPost } from "./incidents.post"
import { handleIncidentsIdGet } from "./[id]/incidents.id.get"
import { handleIncidentsIdPatch } from "./[id]/incidents.id.patch"

export const incidentsRouter = Router()

incidentsRouter.options("/", cors())
incidentsRouter.post("/", cors(), handleIncidentsPost)

incidentsRouter.options("/:id", cors())
incidentsRouter.get("/:id", cors(), handleIncidentsIdGet)
incidentsRouter.patch(
  "/:id",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleIncidentsIdPatch
)
