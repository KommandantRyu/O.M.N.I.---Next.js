"use client";

import * as React from "react";
import { useActionState } from "react";
import { login, register } from "@/actions/auth";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/icons/Icon";

type Mode = "login" | "register";

const INITIAL_STATE: { error: string | null; values: Record<string, string>; role: "student" | "adviser" } = {
  error: null,
  values: {},
  role: "student",
};

export default function AuthPage({
  defaultMode = "login" as Mode,
}: { defaultMode?: Mode } = {}) {
  const [mode, setMode] = React.useState<Mode>(defaultMode);

  const [loginState, loginAction, loginPending] = useActionState(login, INITIAL_STATE);
  const [registerState, registerAction, registerPending] = useActionState(register, INITIAL_STATE);

  return (
    <div className="min-h-svh bg-var(--bg) text-var(--ink) flex flex-col">
      <nav className="sticky top-0 z-20 bg-var(--surface) border-b-1px border-var(--line)">
        <div className="max-w-[1140px] mx-auto px-[20px] py-[16px] flex items-center justify-between">
          <div className="flex items-center gap-[10px]">
            <span className="text-[26px] font-bold tracking-[-0.04em]">O<span className="text-var(--yellow)">M</span>.N.I</span>
          </div>
          <div className="flex items-center gap-[10px]">
            <a href="/" className="round hover:bg-var(--green) hover:text-white transition-colors" aria-label="Home">
              <Icon name="grid" size={18} />
            </a>
          </div>
        </div>
      </nav>

      <div className="auth">
        <div className="auth-decor">
          <div className={`sun-wrap ${mode === "login" ? "t-student" : "t-admin"}`}>
            <div className="sun" />
            <div className="halo" />
            <div className="orbit o1" />
            <div className="orbit o2" />
          </div>
        </div>
        <nav className="auth-nav">
          <div className="auth-nav-in">
            <div className="flex items-center gap-[10px]">
              <span className="text-[26px] font-bold tracking-[-0.04em] text-white">O<span className="text-[#ffd04a]">M</span>.N.I</span>
            </div>
            <div className="auth-nav-act">
              <a
                href="/"
                className="round hover:bg-white hover:text-var(--ink) transition-colors"
                aria-label="Home"
              >
                <Icon name="grid" size={18} />
              </a>
            </div>
          </div>
        </nav>

        <div className="auth-card">
          <div className="tabs">
            <button
              onClick={() => setMode("login")}
              className={mode === "login" ? "on" : ""}
            >
              Sign in
            </button>
            <button
              onClick={() => setMode("register")}
              className={mode === "register" ? "on" : ""}
            >
              Create account
            </button>
          </div>

          {mode === "login" ? (
            <form action={loginAction}>
              <h1 className="text-[52px] font-bold mb-[4px]">Welcome back.</h1>
              <p className="sub text-var(--muted) mb-[6px]">
                Sign in to your O.M.N.I account
              </p>
              {loginState.error && (
                <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] mb-[14px] show">
                  {loginState.error}
                </div>
              )}
              <Field
                label="Email address"
                type="email"
                name="email"
                defaultValue={loginState.values.email || ""}
                required
              />
              <Field label="Password" type="password" name="password" required />
              <Button type="submit" variant="default" className="w-full mt-[24px]" disabled={loginPending}>
                {loginPending ? "Signing in…" : "Sign in"}
              </Button>
              <p className="hint mt-[20px]">
                Demo: maya@north.edu (student) · admin@codecraft.edu (adviser) — password "password"
              </p>
            </form>
          ) : (
            <form action={registerAction}>
              <h1 className="text-[52px] font-bold mb-[4px]">Create your account.</h1>
              <p className="sub text-var(--muted) mb-[6px]">
                Join O.M.N.I and connect with campus organizations
              </p>
              {registerState.error && (
                <div className="bg-[#fbe6e1] text-[#a33a28] rounded-[10px] px-[14px] py-[10px] text-[13px] mb-[14px] show">
                  {registerState.error}
                </div>
              )}
              <div className="role-pick mb-[10px]">
                <label className="role-opt cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value="student"
                    defaultChecked={registerState.role === "student"}
                    readOnly
                  />
                  <div className="role-ic"><Icon name="userplus" size={18} /></div>
                  <div className="role-tx">
                    <strong className={registerState.role === "student" ? "text-white" : ""}>Student</strong>
                    <small className={registerState.role === "student" ? "text-white/90" : ""}>I want to join organizations</small>
                  </div>
                </label>
                <label className="role-opt cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value="adviser"
                    defaultChecked={registerState.role === "adviser"}
                    readOnly
                  />
                  <div className="role-ic"><Icon name="building" size={18} /></div>
                  <div className="role-tx">
                    <strong className={registerState.role === "adviser" ? "text-white" : ""}>Adviser</strong>
                    <small className={registerState.role === "adviser" ? "text-white/90" : ""}>I run an organization</small>
                  </div>
                </label>
              </div>
              <Field label="Full name" name="full_name" defaultValue={registerState.values.full_name || ""} required />
              <Field label="University email" type="email" name="email" defaultValue={registerState.values.email || ""} required />
              <Field label="Organization name" name="org_name" defaultValue={registerState.values.org_name || ""} hint="Only required for advisers" />
              <Field label="Password" type="password" name="password" required hint="At least 6 characters" />
              <Button type="submit" variant="default" className="w-full block mt-[24px]" disabled={registerPending}>
                {registerPending ? "Creating account…" : "Create account"}
              </Button>
              <p className="hint mt-[16px]">
                Already have an account?{" "}
                <a href="#" onClick={(e) => { e.preventDefault(); setMode("login"); }} className="underline">
                  Sign in
                </a>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
