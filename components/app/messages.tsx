"use client"

import { Toast } from "@base-ui/react/toast"

import { appCopy } from "./appCopy"
import { useFrame } from "./frameContext"

const messages = Toast.createToastManager<{ actions: readonly Action[] }>()

/** At the bottom of the page. It stays until it is closed or another one comes. */
export function sayProblem(text: string) {
  messages.close()
  messages.add({ description: text, priority: "high", timeout: 0 })
}

/** A button in a message. It closes the message. */
type Action = { name: string; onClick: () => void }

const DONE_MS = 10_000

/**
 * Something that has worked, and how to undo it. It goes by itself, but not while
 * somebody points at it or has the keyboard on it. Gives back how to close it.
 */
export function sayDone(text: string, undo?: Action) {
  return say(text, [undo], DONE_MS)
}

/** Something to decide, or to leave as it is. It stays. Gives back how to close it. */
export function sayUntil(text: string, actions: readonly (Action | undefined)[]) {
  return say(text, actions, 0)
}

function say(text: string, actions: readonly (Action | undefined)[], timeout: number) {
  messages.close()
  const id = messages.add({
    description: text,
    timeout,
    data: { actions: actions.filter((action) => !!action) },
  })
  return () => messages.close(id)
}

/** Once it isn't true any more */
export const problemSolved = () => messages.close()

export function Messages() {
  const { popups } = useFrame()
  return (
    <Toast.Provider toastManager={messages} limit={1}>
      <Toast.Portal container={popups}>
        <Toast.Viewport className="fixed inset-x-0 bottom-(--edge) z-50 mx-auto w-max max-w-[min(460px,calc(100vw-20px))] outline-none">
          <List />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function List() {
  const { toasts, close } = Toast.useToastManager<{ actions: readonly Action[] }>()
  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      className="popup outline-ring focus-visible:outline-2 data-ending-style:hidden"
    >
      <Toast.Content className="flex items-center gap-2 py-1.25 pr-1.25 pl-4">
        <Toast.Description className="flex-1 text-ink" />
        {toast.data?.actions.map(({ name, onClick }) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              close(toast.id)
              onClick()
            }}
            className="shrink-0 cursor-pointer rounded-lg px-2.5 py-2 text-ink outline-ring hover:bg-hover focus-visible:outline-2"
          >
            {name}
          </button>
        ))}
        <Toast.Close className="cursor-pointer rounded-lg px-2.5 py-2 outline-ring hover:bg-hover focus-visible:outline-2">
          {appCopy.close}
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ))
}
