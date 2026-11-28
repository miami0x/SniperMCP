import { AdvancedHeader } from '@/components/landing/AdvancedHeader';
import { FluidSmokeHost } from '@/components/landing/FluidSmokeHost';
import { HeroPortalDive } from '@/components/landing/HeroPortalDive';
import { LiveTerminalReel } from '@/components/landing/LiveTerminalReel';
import { ManifestoAndCapabilities } from '@/components/landing/ManifestoAndCapabilities';
import { RecentWorksShowcase } from '@/components/landing/RecentWorksShowcase';
import { SpecsLedger } from '@/components/landing/SpecsLedger';
import { ClosingAndFooter } from '@/components/landing/ClosingAndFooter';

export default function LandingPage() {
  return (
    <div className="font-editorial relative min-h-screen bg-[#030303] text-white selection:bg-white selection:text-black">
      {/* Interactive WebGL Fluid/Smoke Background (ported from reference-ui/advanced.team splash-bg) */}
      <FluidSmokeHost />

      <div className="relative z-10">
        {/* 1. TOP NAVIGATION (split-hover roll + ellipse hover + fullscreen mobile popup) */}
        <AdvancedHeader />

        <main>
          {/* 2. 3D SNIPER BUST HERO & PORTAL-DIVE SCENE (/models/sniper.glb intact) */}
          <HeroPortalDive />

          {/* 3. IMMEDIATE POST-DIVE SHOWCASE (/videos/reel.mp4 + dark chart fallback + LIVE TERMINAL) */}
          <LiveTerminalReel />

          {/* 4 & 5. EDITORIAL MANIFESTO, 4-ITEM CAPABILITIES + IMAGE MARQUEE, PHILOSOPHY & PROMPTS */}
          <ManifestoAndCapabilities />

          {/* 6. RECENT WORKS — 12 ASYMMETRIC STAGGERED PHOTO CARDS (preserved as-is with local assets) */}
          <RecentWorksShowcase />

          {/* 7. RECOGNITION / ARCHITECTURE TABULAR NUMERIC LEDGER */}
          <SpecsLedger />
        </main>

        {/* 8. CLOSING PORTAL CTA + 5-COLUMN EDITORIAL FOOTER + MASSIVE "snipe first" SIGN-OFF */}
        <ClosingAndFooter />
      </div>
    </div>
  );
}
