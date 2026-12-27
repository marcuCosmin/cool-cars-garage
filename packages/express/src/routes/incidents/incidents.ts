import { Router } from "express"
import cors from "cors"

import { handleIncidentsIdGet } from "./[id]/incidents.id.get"

export const incidentsRouter = Router()

incidentsRouter.options("/:id", cors())
incidentsRouter.get("/:id", cors(), handleIncidentsIdGet)
