"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react"

import {
  SignInDialog,
  type SignInDialogStep,
} from "@/components/sign-in/sign-in-dialog"

export type SignInEntryStep = "email" | "profile"

type SignInContextValue = {
  open: (step?: SignInEntryStep) => void
}

const SignInContext = createContext<SignInContextValue | null>(null)

// `brand` and `privacyUrl` come from a server component, so no client code
// imports the challenge content (which holds every day's lesson).
type SignInProviderProps = {
  children: React.ReactNode
  brand: string
  privacyUrl: string
}

export function SignInProvider({
  children,
  brand,
  privacyUrl,
}: SignInProviderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState<SignInDialogStep>("email")
  // The element that opened the dialog, to give focus back to on close.
  const openerRef = useRef<HTMLElement | null>(null)

  // "profile" is for a signed-in account that has not finished signing up.
  const open: SignInContextValue["open"] = useCallback(
    (entryStep = "email") => {
      const active = document.activeElement
      openerRef.current =
        active instanceof HTMLElement && active !== document.body
          ? active
          : null
      setStep(entryStep)
      setIsOpen(true)
    },
    []
  )

  const value = useMemo(() => ({ open }), [open])

  return (
    <SignInContext.Provider value={value}>
      {children}
      <SignInDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        step={step}
        onStepChange={setStep}
        openerRef={openerRef}
        brand={brand}
        privacyUrl={privacyUrl}
      />
    </SignInContext.Provider>
  )
}

export function useSignIn(): SignInContextValue {
  const context = useContext(SignInContext)
  if (!context) {
    throw new Error("useSignIn must be used inside SignInProvider")
  }
  return context
}
