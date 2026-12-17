"use client"

import {
  useSignIn,
  type SignInEntryStep,
} from "@/components/sign-in/sign-in-provider"
import { Button } from "@/components/ui/button"

type SignInButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  "onClick"
> & {
  step?: SignInEntryStep
}

export function SignInButton({ step, ...props }: SignInButtonProps) {
  const { open } = useSignIn()

  return <Button type="button" {...props} onClick={() => open(step)} />
}
