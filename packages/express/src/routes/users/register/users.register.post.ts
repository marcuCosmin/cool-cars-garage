import { getFirestoreDoc } from "@/backend/firebase/utils"
import { firebaseAuth, firestore } from "@/backend/firebase/config"
import { signUpFormFields, type SignUpData } from "@/globals/forms/forms.const"
import type { RegisterUserResponse } from "@/globals/requests/requests.model"

import { getFormValidationResult } from "@/utils/get-form-validation-result"
import type { Request, Response } from "@/models"

export const handleUsersRegisterPost = async (
  req: Request<undefined, RegisterUserResponse, SignUpData>,
  res: Response<RegisterUserResponse>
) => {
  const { invitationId, ...payload } = req.body
  const { errors, filteredData: registerPayload } =
    await getFormValidationResult({
      schema: signUpFormFields,
      data: payload
    })

  if (errors) {
    res.status(400).json({
      error: "Invalid form data",
      details: errors
    })

    return
  }

  const { password } = registerPayload

  const invitation = await getFirestoreDoc({
    collection: "invitations",
    docId: invitationId
  })

  if (!invitation?.isActive) {
    res.status(400).json({
      error:
        "This invitation is no longer available, ask your manager for a new one"
    })

    return
  }

  await firebaseAuth.createUser({
    uid: invitation.uid,
    email: invitation.email,
    password
  })

  const authToken = await firebaseAuth.createCustomToken(invitation.uid)

  await firestore.collection("invitations").doc(invitation.id).delete()

  res.status(200).json({
    authToken
  })
}
