import type { AuthUser } from "@/globals/firestore/firestore.model"

type HasOwnershipProps<Resource> = {
  resource: Resource
  user: AuthUser
  ownerField: keyof Resource
}

export const hasOwnership = <Resource>({
  resource,
  user,
  ownerField
}: HasOwnershipProps<Resource>) => {
  if (user.role === "admin" || user.role === "manager") {
    return true
  }

  return resource[ownerField] === user.uid
}
