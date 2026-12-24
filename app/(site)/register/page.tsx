import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signUp } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { GoogleButton } from "@/components/google-button";
import { googleReady } from "@/lib/google";
import { safeNext } from "@/lib/safe-next";
import { getViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function Register({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if (await getViewer()) redirect(next);
  const google = await googleReady();
  return (
    <div className="auth">
      <h1>Create an account</h1><p>Save trips and follow your enquiries. You do not need one to contact us.</p>
      {google && <><GoogleButton next={next} /><p className="or">or use your email</p></>}
      <ActionForm action={signUp} submit="Create account">
        <input type="hidden" name="next" value={next} />
        <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" autoComplete="name" maxLength={120} required /></div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
        <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={10} aria-describedby="rule" required /><p className="small quiet" id="rule" style={{ marginTop: 6 }}>At least 10 characters, with a letter and a number.</p></div>
      </ActionForm>
      <p style={{ marginTop: 24 }}>Already have an account? <Link className="link" href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link></p>
      <p className="small quiet" style={{ marginTop: 16 }}>By continuing you accept our <Link href="/terms-and-conditions">terms</Link> and <Link href="/privacy-policy">privacy policy</Link>.</p>
    </div>
  );
}
