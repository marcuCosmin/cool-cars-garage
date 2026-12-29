import { Router } from "express"
import cors from "cors"

import { handleFaultsIdPatch } from "./[id]/faults.id.patch"

export const faultsRouter = Router()

faultsRouter.options("/:id", cors({ origin: process.env.ALLOWED_ORIGIN }))
faultsRouter.patch(
  "/:id",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleFaultsIdPatch
)
