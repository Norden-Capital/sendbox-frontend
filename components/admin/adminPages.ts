import { DocumentTextIcon, PeopleIcon } from "@/components/icons/iconsax"

/** Everything under Admin. Each page needs <OwnerOnly> too. */
export const adminPages = {
  users: { name: "Users", path: "/admin", Icon: PeopleIcon },
  log: { name: "Log", path: "/admin/log", Icon: DocumentTextIcon },
}
