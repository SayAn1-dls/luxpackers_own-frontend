import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signIn } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { GoogleButton } from "@/components/google-button";
import { googleReady } from "@/lib/google";
import { safeNext } from "@/lib/safe-next";
import { getViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };
const problems: Record<string, string> = {
  google: "Google sign-in is not connected yet. Please use your email for now.",
  link: "That sign-in link did not work or has expired. Please try again.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; problem?: string }> }) {
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await getViewer()) redirect(next);
  const problem = problems[query.problem ?? ""];
  const google = await googleReady();
  return (
    <div className="auth">
      <h1>Welcome back</h1><p>Sign in to see your enquiries and saved trips.</p>
      {problem && <p className="notice bad" role="alert" style={{ marginTop: 24 }}>{problem}</p>}
      {google && <><GoogleButton next={next} /><p className="or">or use your email</p></>}
      <ActionForm action={signIn} submit="Sign in">
        <input type="hidden" name="next" value={next} />
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
        <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
      </ActionForm>
      <p style={{ marginTop: 24 }}><Link href="/forgot-password">Forgot your password?</Link></p>
      <p>New here? <Link className="link" href={`/register?next=${encodeURIComponent(next)}`}>Create an account</Link></p>
    </div>
  );
}
