import { useSearchParams } from "react-router"

import { SignUpForm } from "@/components/core/SignUp/SignUpForm"

import { NotFound } from "@/components/core/NotFound"

export const SignUp = () => {
  const [searchParams] = useSearchParams()
  const invitationId = searchParams.get("invitationId")

  if (!invitationId) {
    return <NotFound />
  }

  return <SignUpForm invitationId={invitationId} />
}
