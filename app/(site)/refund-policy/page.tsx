import { LegalPage } from "@/components/legal-page";
import { refunds } from "@/content/legal";

export const metadata = { title: refunds.title, description: refunds.intro };
export default function Page() {
  return <LegalPage doc={refunds} />;
}
