import { useState, useCallback } from "react";
import LoadingScreen from "@/components/LoadingScreen";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import StartHere from "@/components/StartHere";
import Features from "@/components/Features";
import ArmsStrip from "@/components/ArmsStrip";
import CommandTree, { type ArmPick } from "@/components/CommandTree";
import SalaryInsights from "@/components/SalaryInsights";
import Quiz from "@/components/Quiz";
import CountyExplorer from "@/components/CountyExplorer";
import MCAExplorer from "@/components/MCAExplorer";
import ParastatalPayroll from "@/components/ParastatalPayroll";
import GovernmentFinance from "@/components/GovernmentFinance";
import Constitution from "@/components/Constitution";
import History from "@/components/History";
import { MadeInKenya } from "@/components/Cloth";
import Footer from "@/components/Footer";
import { useScrollToSection } from "@/hooks/useScrollToSection";

/** Follows the address. In Index itself, every link to a section would draw the whole page again */
const ScrollToSection = () => {
  useScrollToSection();
  return null;
};

const Index = () => {
  const [pick, setPick] = useState<ArmPick>();
  const [loaded, setLoaded] = useState(false);
  const handleLoadDone = useCallback(() => setLoaded(true), []);

  return (
    <div className="overflow-x-hidden">
      {!loaded && <LoadingScreen onDone={handleLoadDone} />}
      <Navbar />
      <main>
      <Hero />
      <StartHere />
      <Features />
      <ArmsStrip onPick={(arm) => setPick({ arm })} />
      <CommandTree pick={pick} />
      <SalaryInsights />
      <ParastatalPayroll />
      <GovernmentFinance />
      <CountyExplorer />
      <MCAExplorer />
      <Quiz />
      <Constitution />
      <History />
      <MadeInKenya />
      </main>
      <Footer />
      <ScrollToSection />
    </div>
  );
};

export default Index;
