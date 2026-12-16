"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"

import { SignInButton } from "@/components/sign-in/sign-in-button"
import { Button } from "@/components/ui/button"

// Focus ring that stays visible against the primary-coloured bar.
const focusClassName =
  "focus-visible:border-primary-foreground focus-visible:ring-primary-foreground/50"

// Ghost icon button recoloured for the primary-coloured bar. The aria-expanded
// overrides cancel the ghost variant's "open menu" background.
const toggleClassName =
  focusClassName +
  " text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground aria-expanded:bg-transparent aria-expanded:text-primary-foreground dark:hover:bg-primary-foreground/10"

type GuestBarProps = {
  // "onboarding": signed in, but the name and consent step is not done.
  mode: "guest" | "onboarding"
}

export function GuestBar({ mode }: GuestBarProps) {
  const [expanded, setExpanded] = useState(true)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const hasToggled = useRef(false)

  // The toggle is a different element in each state, so move focus to the new
  // one after a toggle (but not on the first render).
  useEffect(() => {
    if (hasToggled.current) {
      toggleRef.current?.focus()
    }
  }, [expanded])

  function toggle(next: boolean) {
    hasToggled.current = true
    setExpanded(next)
  }

  if (!expanded) {
    return (
      <div
        data-slot="guest-bar"
        className="fixed right-4 bottom-0 z-30 rounded-t-2xl bg-primary/95 px-2 pt-1 pb-[env(safe-area-inset-bottom)] text-primary-foreground backdrop-blur-sm"
      >
        <Button
          ref={toggleRef}
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Expand"
          aria-expanded={false}
          className={toggleClassName}
          onClick={() => toggle(true)}
        >
          <ChevronUp />
        </Button>
      </div>
    )
  }

  return (
    <div
      data-slot="guest-bar"
      className="fixed inset-x-0 bottom-0 z-30 bg-primary/95 pb-[env(safe-area-inset-bottom)] text-primary-foreground backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <p className="min-w-0 flex-1 font-heading text-sm font-semibold sm:text-base">
          {mode === "onboarding"
            ? "Finish signing up to save your progress"
            : "Sign up to save your progress"}
        </p>
        {mode === "onboarding" ? (
          <SignInButton
            step="profile"
            variant="secondary"
            className={focusClassName}
          >
            Finish sign-up
          </SignInButton>
        ) : (
          <SignInButton variant="secondary" className={focusClassName}>
            Log in
          </SignInButton>
        )}
        <Button
          ref={toggleRef}
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Collapse"
          aria-expanded={true}
          className={toggleClassName}
          onClick={() => toggle(false)}
        >
          <ChevronDown />
        </Button>
      </div>
    </div>
  )
}
