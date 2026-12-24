import { setPassword } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { requireViewer } from "@/lib/session";

export const metadata = { title: "Choose a new password", robots: { index: false } };
export default async function Reset() {
  await requireViewer("/reset-password");
  return (
    <div className="auth"><h1>Choose a new password</h1><p>At least 10 characters, with a letter and a number.</p>
      <ActionForm action={setPassword} submit="Save password">
        <div className="field"><label htmlFor="password">New password</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required /></div>
      </ActionForm></div>
  );
}
