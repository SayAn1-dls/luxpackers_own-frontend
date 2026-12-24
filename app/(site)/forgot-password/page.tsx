import { requestReset } from "@/app/actions";
import { ActionForm } from "@/components/action-form";

export const metadata = { title: "Reset your password", robots: { index: false } };
export default function Forgot() {
  return (
    <div className="auth"><h1>Reset your password</h1><p>Enter your email and we will send you a link.</p>
      <ActionForm action={requestReset} submit="Send the link">
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
      </ActionForm></div>
  );
}
