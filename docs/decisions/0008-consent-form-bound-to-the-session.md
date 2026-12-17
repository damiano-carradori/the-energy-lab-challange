# 0008 — The consent form is bound to the session, not to an account

Date: 2026-12-16
Status: accepted

## Context

`completeSignUp` saves the name and consent for whoever the current session belongs to. On a shared browser, a consent form can be left open in one tab while another tab signs out and signs in as a different person. Submitting the old form then saves its answers to the account that is signed in now, not to the one that opened the form. The gap was found in review.

## Decision

Accept the gap for now. Closing it means sending the expected account with the form and refusing a mismatch, which changes the interfaces of the sign-in dialog and of `completeSignUp`.

## Consequences

- The risk is limited to shared browsers, and to an account that has not finished signing up: a first consent is never overwritten.
- It is listed under Known limitations in [SECURITY.md](../SECURITY.md). Revisit it when the dialog or the action next changes.
