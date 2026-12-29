"use client"

import { createContext, useContext, useState } from "react"

type CarryOver = {
  /** The email typed on one screen, or the one a link belongs to. */
  email: string
  setEmail: (email: string) => void
  /** Something the sign-in page has to say, such as "Your password was changed." */
  notice: string
  setNotice: (notice: string) => void
}

const CarryOverContext = createContext<CarryOver>({
  email: "",
  setEmail: () => {},
  notice: "",
  setNotice: () => {},
})

/** What one screen hands over to the next. Kept in memory only. */
export function CarryOverProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState("")
  const [notice, setNotice] = useState("")
  return (
    <CarryOverContext value={{ email, setEmail, notice, setNotice }}>
      {children}
    </CarryOverContext>
  )
}

export const useCarryOver = () => useContext(CarryOverContext)
