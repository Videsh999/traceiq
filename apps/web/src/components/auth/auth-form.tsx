"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  resetPasswordAction,
  signInAction,
  signUpAction,
  type AuthActionState,
} from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

const initial: AuthActionState = {};

export function SignInForm() {
  const [state, action, pending] = useActionState(signInAction, initial);

  return (
    <form action={action} className="space-y-4">
      <Field id="email" name="email" type="email" label="Email" placeholder="you@college.edu" required />
      <Field id="password" name="password" type="password" label="Password" required />
      {state.error ? <ErrorText text={state.error} /> : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Continue"}
      </Button>
      <p className="text-center text-sm text-muted">
        <Link href="/auth/forgot-password" className="underline">
          Forgot password?
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUpAction, initial);

  return (
    <form action={action} className="space-y-4">
      <Field id="full_name" name="full_name" label="Full name" placeholder="Alex Rivera" required />
      <Field id="email" name="email" type="email" label="Email" placeholder="you@college.edu" required />
      <Field
        id="password"
        name="password"
        type="password"
        label="Password"
        placeholder="At least 8 characters"
        minLength={8}
        required
      />
      {state.error ? <ErrorText text={state.error} /> : null}
      {state.success ? <SuccessText text={state.success} /> : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creating…" : "Create account"}
      </Button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);

  return (
    <form action={action} className="space-y-4">
      <Field id="email" name="email" type="email" label="Email" required />
      {state.error ? <ErrorText text={state.error} /> : null}
      {state.success ? <SuccessText text={state.success} /> : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}

function Field(props: {
  id: string;
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={props.id} className="text-sm font-medium">
        {props.label}
      </label>
      <input
        id={props.id}
        name={props.name}
        type={props.type ?? "text"}
        required={props.required}
        minLength={props.minLength}
        placeholder={props.placeholder}
        className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none ring-primary focus:ring-2"
      />
    </div>
  );
}

function ErrorText({ text }: { text: string }) {
  return (
    <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
      {text}
    </p>
  );
}

function SuccessText({ text }: { text: string }) {
  return (
    <p className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
      {text}
    </p>
  );
}
