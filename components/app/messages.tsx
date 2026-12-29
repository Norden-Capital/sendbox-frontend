"use client"

import { Toast } from "@base-ui/react/toast"

import {
  CloseCircleIcon,
  TickCircleIcon,
  Warning2Icon,
} from "@/components/icons/iconsax"
import { IconButton } from "@/components/ui/button"

import { appCopy } from "./appCopy"
import { useFrame } from "./frameContext"

const GOOD_NEWS_MS = 6_000
const messages = Toast.createToastManager()

/** Good news, at the bottom of the page. It leaves by itself. */
export function say(text: string) {
  messages.close()
  messages.add({ description: text, timeout: GOOD_NEWS_MS })
}

/** Stays until it is closed. Problems inside a form or dialog are shown there instead. */
export function sayProblem(text: string) {
  messages.close()
  messages.add({
    description: text,
    type: "problem",
    priority: "high",
    timeout: 0,
  })
}

/** One message at a time: a new one takes the place of the old one. */
export function Messages() {
  const { popups } = useFrame()
  return (
    <Toast.Provider toastManager={messages} limit={1}>
      <Toast.Portal container={popups}>
        <Toast.Viewport className="fixed inset-x-0 bottom-6.5 z-50 mx-auto w-max max-w-[min(520px,calc(100vw-20px))] outline-none phone:bottom-3.5 phone:w-[calc(100vw-20px)]">
          <List />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function List() {
  const { toasts } = Toast.useToastManager()
  return toasts.map((toast) => {
    const problem = toast.type === "problem"
    const Icon = problem ? Warning2Icon : TickCircleIcon
    return (
      <Toast.Root
        key={toast.id}
        toast={toast}
        className="rounded-[15px] border border-line-strong bg-popover text-[13.5px]/4.75 font-medium text-ink shadow-popup outline-offset-2 outline-ring focus-visible:outline-2 motion-safe:animate-come-up data-ending-style:hidden phone:text-[14.5px]/5"
      >
        <Toast.Content className="flex items-center gap-2.5 py-2.25 pr-1.75 pl-3.5">
          <Icon
            className={`size-4.5 shrink-0 ${problem ? "text-red" : "text-green"}`}
          />
          <Toast.Description className="flex-1 wrap-anywhere" />
          <Toast.Close
            render={<IconButton label={appCopy.buttons.close} />}
          >
            <CloseCircleIcon />
          </Toast.Close>
        </Toast.Content>
      </Toast.Root>
    )
  })
}
