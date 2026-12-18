import { Router } from "express"
import cors from "cors"

import { handleChecksPost } from "./checks.post"

export const checksRouter = Router()

checksRouter.options("/", cors())
checksRouter.post("/", cors(), handleChecksPost)
