import { Portfolio } from "@/components/portfolio";
import { getPortfolioData } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPortfolioData();
  return <Portfolio data={data} />;
}
