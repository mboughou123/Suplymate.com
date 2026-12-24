import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { buildPageAlternates } from "@/lib/locale-metadata";
import HomeTopNav from "@/components/home/HomeTopNav";
import HomeOrchestratorSection from "@/components/home/HomeOrchestratorSection";
import HomeFaqSection from "@/components/home/HomeFaqSection";
import HomeV2Root from "@/components/home-v2/HomeV2Root";
import HomeHeroV2 from "@/components/home-v2/HomeHeroV2";
import HomeLogoMarquee from "@/components/home-v2/HomeLogoMarquee";
import HomeGlobe from "@/components/home-v2/HomeGlobe";
import HomeHowItWorks from "@/components/home-v2/HomeHowItWorks";
import HomeNetworkTeaser from "@/components/home-v2/HomeNetworkTeaser";
import HomeDirectSection from "@/components/home-v2/HomeDirectSection";
import HomeCloseV2 from "@/components/home-v2/HomeCloseV2";
import SiteAssistantWidget from "@/components/SiteAssistantWidget";
import { getHomePageContent } from "@/lib/home-page-data";
import { MATERIAL_CATALOG } from "@/data/material-catalog";
import { INDUSTRIES } from "@/data/industries";
import { getHomeV2Data } from "@/lib/home-v2-data";
import { isGoogleAuthConfigured, isPhoneAuthConfigured } from "@/lib/social-auth";

// Static + ISR. Supplier totals come from the same listing as the Suppliers
// page.
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: buildPageAlternates(locale as Locale) };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const home = getHomePageContent();
  const suppliers = await getHomeV2Data();

  return (
    <HomeV2Root>
      <HomeTopNav light />
      <HomeHeroV2
        supplierCount={suppliers.supplierCount}
        countryCount={suppliers.countryCount}
        social={{ google: isGoogleAuthConfigured(), phone: isPhoneAuthConfigured() }}
      />
      <HomeNetworkTeaser />
      <HomeOrchestratorSection />
      <HomeLogoMarquee logos={suppliers.logos} />
      <HomeGlobe
        supplierCount={suppliers.supplierCount}
        countryCount={suppliers.countryCount}
        verifiedCount={suppliers.verifiedCount}
        topCountries={suppliers.topCountries}
        logos={suppliers.logos.slice(0, 5)}
        materialCount={home.materialCount}
        materialNames={MATERIAL_CATALOG.map((m) => m.name)}
        industries={INDUSTRIES.map((i) => ({ id: i.id, name: i.name }))}
      />
      <HomeHowItWorks />
      <HomeDirectSection />
      <HomeFaqSection />
      <HomeCloseV2 />
      <SiteAssistantWidget />
    </HomeV2Root>
  );
}
