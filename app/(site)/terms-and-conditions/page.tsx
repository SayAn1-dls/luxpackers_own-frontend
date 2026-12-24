import { LegalPage } from "@/components/legal-page";
import { terms } from "@/content/legal";

export const metadata = { title: terms.title, description: terms.intro };
export default function Page() {
  return <LegalPage doc={terms} />;
}
