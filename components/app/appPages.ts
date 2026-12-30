import {
  CrownIcon,
  HomeIcon,
  type Icon,
  MessageQuestionIcon,
  SettingIcon,
  SmsIcon,
} from "@/components/icons/iconsax"
import type { Me } from "@/lib/session"

export type AppPage = {
  name: string
  path: string
  Icon: Icon
  /** Members don't get its tile. The page itself needs <OwnerOnly> too. */
  ownerOnly?: boolean
}

/** Every signed-in page. The sidebar picks its tiles from here. */
export const appPages = {
  dashboard: { name: "Dashboard", path: "/", Icon: HomeIcon },
  emails: { name: "Emails", path: "/emails", Icon: SmsIcon },
  admin: {
    name: "Admin",
    path: "/admin",
    Icon: CrownIcon,
    ownerOnly: true,
  },
  account: { name: "My account", path: "/account", Icon: SettingIcon },
  help: { name: "Help", path: "/help", Icon: MessageQuestionIcon },
} satisfies Record<string, AppPage>

/** Without the pages that somebody with this role can't open. */
export function pagesFor(role: Me["role"], pages: AppPage[]) {
  return pages.filter((page) => !page.ownerOnly || role === "OWNER")
}
