import AeroPortfolio from "@/components/aero/AeroPortfolio";

export default function Home() {
  return (
    <AeroPortfolio
      resumeUrl={`${process.env.PAGES_BASE_PATH ?? ""}/resume.pdf`}
    />
  );
}
