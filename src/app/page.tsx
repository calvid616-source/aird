import { HeroSection } from "@/components/sections/hero-section";
import { AboutSection } from "@/components/sections/about-section";
import { TokenomicsSection } from "@/components/sections/tokenomics-section";
import { HowToParticipateSection } from "@/components/sections/how-to-participate-section";
import { BenefitsSection } from "@/components/sections/benefits-section";
import { TeamSection } from "@/components/sections/team-section";
import { CtaSection } from "@/components/sections/cta-section";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <AboutSection />
      <TeamSection />
      <TokenomicsSection />
      <HowToParticipateSection />
      <BenefitsSection />
      <CtaSection />
    </main>
  );
}
