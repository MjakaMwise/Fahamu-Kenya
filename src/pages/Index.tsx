import { useState, useCallback, useEffect, useRef } from "react";
import LoadingScreen from "@/components/LoadingScreen";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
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
import Footer from "@/components/Footer";
import { useGovernmentData } from "@/hooks/useGovernmentData";

const Index = () => {
  const [pick, setPick] = useState<ArmPick>();
  const [loaded, setLoaded] = useState(false);
  const handleLoadDone = useCallback(() => setLoaded(true), []);

  // The sections above a link's target, such as #quiz, only get their full height with the data.
  // So the page goes to the target again when the data arrives
  const { gov } = useGovernmentData();
  const waiting = useRef(!gov);
  useEffect(() => {
    if (!gov || !waiting.current) return;
    waiting.current = false;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, [gov]);

  return (
    <div className="overflow-x-hidden">
      {!loaded && <LoadingScreen onDone={handleLoadDone} />}
      <Navbar />
      <Hero />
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
      <Footer />
    </div>
  );
};

export default Index;
