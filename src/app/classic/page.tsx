import Link from "next/link";
import NavMenu from "@/components/NavMenu";
import HeroSection from "@/components/HeroSection";
import ProjectsSection from "@/components/ProjectsSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

export const metadata = { title: "Classic portfolio" };

export default function ClassicPortfolio() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <NavMenu />
      <main className="flex-1">
        <HeroSection />
        <ProjectsSection />
        <ContactSection />
      </main>
      <Link
        href="/"
        className="mx-auto mb-8 text-sm text-brand hover:underline"
      >
        Open the Frutiger Aero desktop
      </Link>
      <Footer />
    </div>
  );
}
