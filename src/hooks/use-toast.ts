"use client"

import * as React from "react"

import type { ToastProps } from "@/components/ui/toast"

type Message = Pick<ToastProps, "title" | "variant"> & { description?: string }
type CurrentToast = Message &
  Required<Pick<ToastProps, "open" | "onOpenChange">> & { id: number }

// Only one toast shows at a time. A closed one stays here so that it can animate out.
let current: CurrentToast | undefined
const listeners = new Set<() => void>()

function show(next: CurrentToast) {
  current = next
  listeners.forEach((listener) => listener())
}

export function toast(message: Message) {
  const id = (current?.id ?? 0) + 1
  show({
    ...message,
    id,
    open: true,
    onOpenChange: (open) => {
      if (!open && current?.id === id) show({ ...current, open })
    },
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useToast() {
  return React.useSyncExternalStore(subscribe, () => current, () => undefined)
}
