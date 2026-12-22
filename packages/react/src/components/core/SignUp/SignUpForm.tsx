import { useNavigate } from "react-router"

import { registerUser } from "@/api/api.utils"

import { signInUserAfterCreation } from "@/firebase/firebase.utils"

import { Form } from "@/components/basic/Form/Form"

import { extendFormFields } from "@/utils/extendFormFields"

import {
  signUpFormFields,
  type SignUpFormData
} from "@/globals/forms/forms.const"

type SignUpFormProps = {
  invitationId: string
}

export const SignUpForm = ({ invitationId }: SignUpFormProps) => {
  const fields = extendFormFields({
    fieldsSchema: signUpFormFields,
    additionalFieldsProps: {
      password: {
        label: "Password"
      }
    }
  })

  const navigate = useNavigate()

  const action = async (data: SignUpFormData) => {
    const response = await registerUser({
      ...data,
      invitationId
    })

    if (response.authToken) {
      await signInUserAfterCreation(response.authToken)
      await navigate("/", { replace: true })
    }
  }

  return (
    <Form
      containerClassName="fixed non-relative-center"
      title="Sign Up"
      submitLabel="Sign Up"
      fields={fields}
      action={action}
    />
  )
}
