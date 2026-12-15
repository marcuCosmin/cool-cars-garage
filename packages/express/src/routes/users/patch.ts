import {
  getAuthUser,
  getFirestoreDoc,
  getFirestoreDocs
} from "@/backend/firebase/utils"
import { firebaseAuth, firestore } from "@/backend/firebase/config"

import { getFormValidationResult } from "@/utils/get-form-validation-result"

import type { Request, Response } from "@/models"

import { userEditFields, type UserEditData } from "@/globals/forms/forms.const"
import type {
  DocWithID,
  AuthUser,
  InvitationDoc,
  User,
  UserDoc
} from "@/globals/firestore/firestore.model"
import type { CreateUserResponse } from "@/globals/requests/requests.model"

import { getUserDocData, inviteUser, isEmailUsed } from "./utils"

type UserAccessProps = {
  uid: User["uid"]
  isRegistered: boolean
  invitation?: DocWithID<InvitationDoc>
}

type UpdateUserEmailProps = UserAccessProps & Pick<AuthUser, "email" | "role">

const updateUserEmail = async ({
  uid,
  email,
  role,
  isRegistered,
  invitation
}: UpdateUserEmailProps) => {
  if (isRegistered) {
    await firebaseAuth.updateUser(uid, {
      email
    })

    return
  }

  if (invitation) {
    await firestore.collection("invitations").doc(invitation.id).delete()
  }

  await inviteUser({ uid, email, role })
}

const revokeUserAccess = async ({
  uid,
  isRegistered,
  invitation
}: UserAccessProps) => {
  if (isRegistered) {
    await firebaseAuth.deleteUser(uid)
    return
  }

  if (invitation) {
    await firestore.collection("invitations").doc(invitation.id).delete()
  }
}

export const handleUserPatchRequest = async (
  req: Request<undefined, CreateUserResponse, Partial<UserEditData>>,
  res: Response<CreateUserResponse>
) => {
  const { errors, filteredData: validatedPayload } =
    await getFormValidationResult({
      schema: userEditFields,
      data: req.body
    })

  if (errors) {
    res.status(400).json({
      error: "Invalid form data",
      details: errors
    })

    return
  }

  const { uid, email, ...userPayloadData } = validatedPayload

  const userDoc = await getFirestoreDoc({
    collection: "users",
    docId: uid,
    includeId: false
  })

  if (!userDoc) {
    res.status(400).json({ error: "Invalid uid" })
    return
  }

  let invitation: DocWithID<InvitationDoc> | undefined

  const authUser = await getAuthUser(uid)

  if (authUser?.disabled) {
    res.status(400).json({ error: "User account is disabled" })
    return
  }

  if (!authUser) {
    const [invitationDoc] = await getFirestoreDocs({
      collection: "invitations",
      queries: [["uid", "==", uid]]
    })

    invitation = invitationDoc
  }

  const existingEmail = authUser?.email || invitation?.email
  const isEmailChanged = !!email && email !== existingEmail

  if (isEmailChanged) {
    const emailIsUsed = await isEmailUsed(email)

    if (emailIsUsed) {
      res.status(400).json({
        error: "The provided email is already in use"
      })

      return
    }
  }

  const isRegistered = !!authUser
  const isRoleChanged = userDoc.role !== userPayloadData.role

  const replacedUserDoc = isRoleChanged
    ? await getUserDocData({
        ...userPayloadData,
        creationTimestamp: userDoc.creationTimestamp
      })
    : null

  if (userPayloadData.role === "mechanic" && isRoleChanged) {
    await revokeUserAccess({ uid, isRegistered, invitation })
  }

  if (userPayloadData.role !== "mechanic" && isEmailChanged) {
    await updateUserEmail({
      uid,
      email,
      role: userPayloadData.role,
      isRegistered,
      invitation
    })
  }

  if (replacedUserDoc) {
    await firestore.collection("users").doc(uid).set(replacedUserDoc)
  } else if (Object.keys(userPayloadData).length) {
    await firestore.collection("users").doc(uid).update(userPayloadData)
  }

  const userDocData =
    replacedUserDoc ?? ({ ...userDoc, ...userPayloadData } as UserDoc)

  const isActive =
    isRegistered ||
    userDocData.role === "mechanic" ||
    isEmailChanged ||
    !!invitation?.isActive

  const responseUser = { ...userDocData, uid, isActive } as User

  if (responseUser.role !== "mechanic") {
    responseUser.email = email as string

    if (!isRegistered) {
      responseUser.invitationPending = true
    }
  }

  res.status(200).json({ user: responseUser })
}
