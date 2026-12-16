"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { REGEXP_ONLY_DIGITS } from "input-otp"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import { completeSignUp } from "@/lib/auth/actions"
import {
  NAME_MAX_LENGTH,
  parseSignUpProfile,
  type SignUpProfileError,
} from "@/lib/auth/profile"
import { signInErrorMessage, type SignInError } from "@/lib/auth/sign-in-errors"

export type SignInDialogStep = "email" | "code" | "profile"

const CODE_LENGTH = 6
const RESEND_DELAY_SECONDS = 30

// An error on the profile step, by the field it belongs to.
type ProfileError = SignUpProfileError | "failed"

const PROFILE_ERROR_MESSAGES: Record<ProfileError, string> = {
  invalid_name: "Enter your name.",
  consent_required: "You need to accept the Privacy Policy to continue.",
  failed: "Something went wrong. Try again.",
}

type SignInDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  step: SignInDialogStep
  onStepChange: (step: SignInDialogStep) => void
  openerRef: React.RefObject<HTMLElement | null>
  brand: string
  privacyUrl: string
}

export function SignInDialog({
  open,
  onOpenChange,
  step,
  onStepChange,
  openerRef,
  brand,
  privacyUrl,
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
        // Scrolls inside itself when the screen is shorter than the form, as
        // on a phone held sideways.
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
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
          brand={brand}
          privacyUrl={privacyUrl}
        />
      </DialogContent>
    </Dialog>
  )
}

type SignInFlowProps = {
  step: SignInDialogStep
  onStepChange: (step: SignInDialogStep) => void
  onSignedIn: () => void
  brand: string
  privacyUrl: string
}

function SignInFlow({
  step,
  onStepChange,
  onSignedIn,
  brand,
  privacyUrl,
}: SignInFlowProps) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<
    "send" | "verify" | "save" | "sign-out" | null
  >(null)
  const [sentAt, setSentAt] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const [name, setName] = useState("")
  const [privacyConsent, setPrivacyConsent] = useState(false)
  const [marketingConsent, setMarketingConsent] = useState(false)
  const [profileError, setProfileError] = useState<ProfileError | null>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const codeRef = useRef<HTMLInputElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const privacyRef = useRef<HTMLElement>(null)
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
    const field = {
      email: emailRef,
      code: codeRef,
      profile: nameRef,
    }[step].current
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
      const { data, error } = await authClient.signIn.emailOtp({ email, otp })
      if (!error) {
        // A new account (or one that stopped at the consent step) finishes
        // signing up first; the page behind already shows it as onboarding.
        if (mountedRef.current) {
          if (data.user.privacyConsentAt) onSignedIn()
          else onStepChange("profile")
        }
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

  function showProfileError(profileError: ProfileError) {
    setProfileError(profileError)
    const field =
      profileError === "consent_required" ? privacyRef.current : nameRef.current
    field?.focus()
  }

  async function handleProfileSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busyRef.current) return
    const input = { name, privacyConsent, marketingConsent }
    // The same checks as the server, so a missing answer needs no request.
    const profile = parseSignUpProfile(input)
    if (!profile.ok) {
      showProfileError(profile.error)
      return
    }
    busyRef.current = true
    setPending("save")
    setProfileError(null)
    let failure: ProfileError = "failed"
    try {
      const result = await completeSignUp(input)
      if (result.ok) {
        if (mountedRef.current) onSignedIn()
        router.refresh()
        return
      }
      if (result.error !== "unauthenticated") failure = result.error
    } catch {
      // A network or server failure: report it as a failed save.
    } finally {
      busyRef.current = false
      setPending(null)
    }
    showProfileError(failure)
  }

  // Signs out of the account that has not finished signing up and starts
  // again from an empty email step.
  async function switchEmail() {
    if (busyRef.current) return
    busyRef.current = true
    setPending("sign-out")
    setProfileError(null)
    let signedOut = false
    try {
      const { error } = await authClient.signOut()
      signedOut = !error
    } catch {
      // A network failure: the visitor is still signed in.
    } finally {
      busyRef.current = false
      setPending(null)
    }
    if (!signedOut) {
      showProfileError("failed")
      return
    }
    router.refresh()
    if (!mountedRef.current) return
    setEmail("")
    setCode("")
    setSentAt(null)
    setError(null)
    setName("")
    setPrivacyConsent(false)
    setMarketingConsent(false)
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

  if (step === "profile") {
    const nameError = profileError === "invalid_name"
    const consentError = profileError === "consent_required"
    return (
      <>
        <DialogHeader>
          <DialogTitle>One last step</DialogTitle>
          <DialogDescription>
            Tell us your name and confirm your consent to finish signing up.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleProfileSubmit}
          // The checks run in `handleProfileSubmit`, with our own messages.
          noValidate
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="sign-in-name">Name</Label>
            <Input
              ref={nameRef}
              id="sign-in-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={NAME_MAX_LENGTH}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (nameError) setProfileError(null)
              }}
              readOnly={pending !== null}
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? "sign-in-name-error" : undefined}
            />
            {nameError && (
              <p
                id="sign-in-name-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {PROFILE_ERROR_MESSAGES.invalid_name}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-start gap-3">
              <Checkbox
                ref={privacyRef}
                id="sign-in-privacy"
                name="privacyConsent"
                required
                checked={privacyConsent}
                onCheckedChange={(checked) => {
                  setPrivacyConsent(checked)
                  if (checked && consentError) setProfileError(null)
                }}
                readOnly={pending !== null}
                aria-invalid={consentError ? true : undefined}
                aria-describedby={
                  consentError ? "sign-in-privacy-error" : undefined
                }
                className="mt-0.5"
              />
              <Label
                htmlFor="sign-in-privacy"
                className="leading-snug font-normal"
              >
                <span>
                  I have read the{" "}
                  <a
                    href={privacyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    Privacy Policy
                  </a>{" "}
                  and consent to the processing of my personal data.
                </span>
              </Label>
            </div>
            {consentError && (
              <p
                id="sign-in-privacy-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {PROFILE_ERROR_MESSAGES.consent_required}
              </p>
            )}
          </div>
          <div className="flex items-start gap-3">
            <Checkbox
              id="sign-in-marketing"
              name="marketingConsent"
              checked={marketingConsent}
              onCheckedChange={setMarketingConsent}
              readOnly={pending !== null}
              className="mt-0.5"
            />
            <Label
              htmlFor="sign-in-marketing"
              className="leading-snug font-normal"
            >
              Send me news and offers from {brand} by email.
            </Label>
          </div>
          {profileError === "failed" && (
            <p role="alert" className="text-sm text-destructive">
              {PROFILE_ERROR_MESSAGES.failed}
            </p>
          )}
          <Button type="submit" size="lg" disabled={pending !== null}>
            {pending === "save" ? "Saving…" : "Finish sign-up"}
          </Button>
          <div className="flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pending !== null}
              onClick={switchEmail}
            >
              Use a different email
            </Button>
          </div>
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
