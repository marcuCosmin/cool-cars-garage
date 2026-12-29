import { Router } from "express"
import cors from "cors"

import { handleChecksGet } from "./checks.get"
import { handleChecksPost } from "./checks.post"
import { handleChecksLatestOdoGet } from "./latest-odo/checks.latest-odo.get"
import { handleChecksMineTodayGet } from "./mine/today/checks.mine.today.get"
import { handleChecksIdGet } from "./[id]/checks.id.get"

export const checksRouter = Router()

checksRouter.options("/", cors())
checksRouter.get(
  "/",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleChecksGet
)
checksRouter.post("/", cors(), handleChecksPost)

checksRouter.options("/latest-odo", cors())
checksRouter.get("/latest-odo", cors(), handleChecksLatestOdoGet)

checksRouter.options("/mine/today", cors())
checksRouter.get("/mine/today", cors(), handleChecksMineTodayGet)

checksRouter.options("/:id", cors())
checksRouter.get("/:id", cors(), handleChecksIdGet)
