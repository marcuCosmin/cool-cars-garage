import { Router } from "express"
import cors from "cors"

import { handleUsersGet } from "./users.get"
import { handleUsersMeGet } from "./me/users.me.get"
import { handleUsersMeNotificationsGet } from "./me/notifications/users.me.notifications.get"
import { handleUsersMeNotificationsUnreadCountGet } from "./me/notifications/unread-count/users.me.notifications.unread-count.get"
import { handleUsersMeNotificationsIdPatch } from "./me/notifications/[id]/users.me.notifications.id.patch"
import { handleUsersOptionsGet } from "./options/users.options.get"
import { handleUsersPost } from "./users.post"
import { handleUsersPatch } from "./users.patch"
import { handleUsersDelete } from "./users.delete"
import { handleUsersReinvitePost } from "./reinvite/users.reinvite.post"
import { handleUsersRegisterPost } from "./register/users.register.post"
import { handleUsersGenerateAuthTokenGet } from "./generate-auth-token/users.generate-auth-token.get"
import { handleUsersUpdateActiveStatePost } from "./update-active-state/users.update-active-state.post"

export const usersRouter = Router()

usersRouter.options("/", cors({ origin: process.env.ALLOWED_ORIGIN }))
usersRouter.get(
  "/",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleUsersGet
)
usersRouter.options("/me", cors({ origin: process.env.ALLOWED_ORIGIN }))
usersRouter.get(
  "/me",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleUsersMeGet
)

usersRouter.options("/me/notifications", cors())
usersRouter.get("/me/notifications", cors(), handleUsersMeNotificationsGet)

usersRouter.options("/me/notifications/unread-count", cors())
usersRouter.get(
  "/me/notifications/unread-count",
  cors(),
  handleUsersMeNotificationsUnreadCountGet
)

usersRouter.options("/me/notifications/:id", cors())
usersRouter.patch(
  "/me/notifications/:id",
  cors(),
  handleUsersMeNotificationsIdPatch
)

usersRouter.options("/options", cors({ origin: process.env.ALLOWED_ORIGIN }))
usersRouter.get(
  "/options",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleUsersOptionsGet
)

usersRouter.post(
  "/",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleUsersPost
)
usersRouter.delete(
  "/",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleUsersDelete
)
usersRouter.patch(
  "/",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleUsersPatch
)

usersRouter.options("/reinvite", cors({ origin: process.env.ALLOWED_ORIGIN }))
usersRouter.post(
  "/reinvite",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleUsersReinvitePost
)

usersRouter.options("/register", cors({ origin: process.env.ALLOWED_ORIGIN }))
usersRouter.post(
  "/register",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleUsersRegisterPost
)

usersRouter.options("/generate-auth-token", cors({ origin: "*" }))
usersRouter.get(
  "/generate-auth-token",
  cors({ origin: "*" }),
  handleUsersGenerateAuthTokenGet
)

usersRouter.options(
  "/update-active-state",
  cors({ origin: process.env.ALLOWED_ORIGIN })
)
usersRouter.post(
  "/update-active-state",
  cors({ origin: process.env.ALLOWED_ORIGIN }),
  handleUsersUpdateActiveStatePost
)
