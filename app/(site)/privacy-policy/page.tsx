import { LegalPage } from "@/components/legal-page";
import { privacy } from "@/content/legal";

export const metadata = { title: privacy.title, description: privacy.intro };
export default function Page() {
  return <LegalPage doc={privacy} />;
}
