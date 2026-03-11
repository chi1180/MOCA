import Header from "@/components/Header";
import Hero from "@/components/about/Hero";
import ArchDiagram from "@/components/about/ArchDiagram";
import TechStack from "@/components/about/TechStack";
import DataFlow from "@/components/about/DataFlow";
import ApiShowcase from "@/components/about/ApiShowcase";
import ClosingCta from "@/components/about/ClosingCta";
import SubpageHeader from "@/components/SubpageHeader";

export const metadata = {
  title: "MOCA — 技術紹介",
  description:
    "オンデマンドバス配車プラットフォーム MOCA のシステム構成・技術スタック・APIを紹介します。",
};

export default function AboutPage() {
  return (
    <>
      <SubpageHeader type="about" />
      <div
        className="w-full h-screen overflow-y-scroll snap-y snap-mandatory scroll-smooth"
        style={{ scrollbarWidth: "none" }}
      >
        <Hero />
        <ArchDiagram />
        <TechStack />
        <DataFlow />
        <ApiShowcase />
        <ClosingCta />
      </div>
    </>
  );
}
