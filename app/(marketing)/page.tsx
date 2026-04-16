import { LandingPage } from "@/components/landing-page";
import { getPublicContent } from "@/lib/data/app";

export default async function HomePage() {
  const content = await getPublicContent();
  return <LandingPage content={content as any} />;
}
