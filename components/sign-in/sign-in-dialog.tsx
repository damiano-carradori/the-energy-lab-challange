"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { REGEXP_ONLY_DIGITS } from "input-otp"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"
import { signInErrorMessage, type SignInError } from "@/lib/auth/sign-in-errors"

export type SignInDialogStep = "email" | "code"

const CODE_LENGTH = 6
const RESEND_DELAY_SECONDS = 30

type SignInDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  step: SignInDialogStep
  onStepChange: (step: SignInDialogStep) => void
  openerRef: React.RefObject<HTMLElement | null>
}

export function SignInDialog({
  open,
  onOpenChange,
  step,
  onStepChange,
  openerRef,
}: SignInDialogProps) {
  // Bumped once the dialog has finished closing, so the next open starts
  // from an empty form.
  const [resetKey, setResetKey] = useState(0)

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        if (nextOpen) return
        onStepChange("email")
        setResetKey((key) => key + 1)
      }}
    >
      <DialogContent
        // Base UI has no trigger to return to here, so name the opener. After
        // a sign-in it may be gone (the header swaps it for the account menu).
        finalFocus={() => {
          const opener = openerRef.current
          return opener?.isConnected ? opener : true
        }}
      >
        <SignInFlow
          key={resetKey}
          step={step}
          onStepChange={onStepChange}
          onSignedIn={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

type SignInFlowProps = {
  step: SignInDialogStep
  onStepChange: (step: SignInDialogStep) => void
  onSignedIn: () => void
}

function SignInFlow({ step, onStepChange, onSignedIn }: SignInFlowProps) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<"send" | "verify" | null>(null)
  const [sentAt, setSentAt] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const emailRef = useRef<HTMLInputElement>(null)
  const codeRef = useRef<HTMLInputElement>(null)
  // Set synchronously, unlike `pending`, so a second submit fired before the
  // next render cannot start a second request.
  const busyRef = useRef(false)
  // False once this flow is gone (dialog closed or reset), so a request that
  // finishes late cannot drive the dialog that replaced it.
  const mountedRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // Tick once a second until the resend delay is over.
  useEffect(() => {
    if (sentAt === null) return
    const timer = window.setInterval(() => {
      const time = Date.now()
      setNow(time)
      if (time >= sentAt + RESEND_DELAY_SECONDS * 1000) {
        window.clearInterval(timer)
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [sentAt])

  // Move focus to the field of the step being shown. When the previous step's
  // field had focus, its removal makes Base UI pull focus back to the popup on
  // the next animation frame, so focus again in a frame requested after it.
  useEffect(() => {
    const field = step === "email" ? emailRef.current : codeRef.current
    field?.focus()
    const frame = window.requestAnimationFrame(() => field?.focus())
    return () => window.cancelAnimationFrame(frame)
  }, [step])

  const resendIn =
    sentAt === null
      ? 0
      : Math.max(
          0,
          Math.ceil((sentAt + RESEND_DELAY_SECONDS * 1000 - now) / 1000)
        )

  async function sendCode(address: string): Promise<boolean> {
    busyRef.current = true
    setPending("send")
    setError(null)
    let failure: SignInError = null
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: address,
        type: "sign-in",
      })
      if (!error) {
        const time = Date.now()
        setSentAt(time)
        setNow(time)
        return true
      }
      failure = error
    } catch {
      // A network failure: report it like any other failed send.
    } finally {
      busyRef.current = false
      setPending(null)
    }
    setError(signInErrorMessage("email", failure))
    return false
  }

  async function handleEmailSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busyRef.current) return
    const address = email.trim()
    setEmail(address)
    setCode("")
    const sent = await sendCode(address)
    if (!sent) emailRef.current?.focus()
    else if (mountedRef.current) onStepChange("code")
  }

  async function verify(otp: string) {
    if (busyRef.current || otp.length !== CODE_LENGTH) return
    busyRef.current = true
    setPending("verify")
    setError(null)
    let failure: SignInError = null
    try {
      const { error } = await authClient.signIn.emailOtp({ email, otp })
      if (!error) {
        if (mountedRef.current) onSignedIn()
        router.refresh()
        return
      }
      failure = error
    } catch {
      // A network failure: report it like any other failed verification.
    } finally {
      busyRef.current = false
      setPending(null)
    }
    setError(signInErrorMessage("code", failure))
    setCode("")
    codeRef.current?.focus()
  }

  async function handleResend() {
    if (busyRef.current || resendIn > 0) return
    setCode("")
    await sendCode(email)
    codeRef.current?.focus()
  }

  function backToEmail() {
    setError(null)
    setCode("")
    onStepChange("email")
  }

  if (step === "email") {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Log in or sign up</DialogTitle>
          <DialogDescription>
            Enter your email and we&apos;ll send you a 6-digit code.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleEmailSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="sign-in-email">Email</Label>
            <Input
              ref={emailRef}
              id="sign-in-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              // Not disabled, which would drop focus: the code goes to the
              // address as it was when sent.
              readOnly={pending !== null}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "sign-in-error" : undefined}
            />
            {error && (
              <p
                id="sign-in-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {error}
              </p>
            )}
          </div>
          <Button type="submit" size="lg" disabled={pending !== null}>
            {pending === "send" ? "Sending…" : "Send code"}
          </Button>
        </form>
      </>
    )
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Check your email</DialogTitle>
        <DialogDescription>
          We sent a 6-digit code to{" "}
          <span className="font-medium wrap-anywhere text-foreground">
            {email}
          </span>
          .
        </DialogDescription>
      </DialogHeader>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void verify(code)
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="sign-in-code">Code</Label>
          <InputOTP
            ref={codeRef}
            id="sign-in-code"
            maxLength={CODE_LENGTH}
            pattern={REGEXP_ONLY_DIGITS}
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(value) => {
              setCode(value)
              if (value) setError(null)
            }}
            onComplete={(value: string) => void verify(value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "sign-in-error" : undefined}
          >
            <InputOTPGroup>
              {Array.from({ length: CODE_LENGTH }, (_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  aria-invalid={error ? true : undefined}
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
          {error && (
            <p
              id="sign-in-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {error}
            </p>
          )}
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={pending !== null || code.length !== CODE_LENGTH}
        >
          {pending === "verify" ? "Verifying…" : "Verify"}
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={pending !== null || resendIn > 0}
            onClick={handleResend}
          >
            {pending === "send"
              ? "Sending…"
              : resendIn > 0
                ? `Resend code in ${resendIn}s`
                : "Resend code"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={pending !== null}
            onClick={backToEmail}
          >
            Use a different email
          </Button>
        </div>
      </form>
    </>
  )
}
