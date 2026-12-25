import { useState, useCallback, useEffect } from "react";
import LoadingScreen from "@/components/LoadingScreen";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import StartHere from "@/components/StartHere";
import Features from "@/components/Features";
import ArmsStrip from "@/components/ArmsStrip";
import CommandTree from "@/components/CommandTree";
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

const Index = () => {
  const [filterCls, setFilterCls] = useState<string | undefined>();
  const [loaded, setLoaded] = useState(false);
  const handleLoadDone = useCallback(() => setLoaded(true), []);

  // The browser looks for the section of a link such as /#structure before the page is there
  useEffect(() => {
    if (loaded) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [loaded]);

  return (
    <div className="overflow-x-hidden">
      {!loaded && <LoadingScreen onDone={handleLoadDone} />}
      <Navbar />
      <main>
      <Hero />
      <StartHere />
      <Features />
      <ArmsStrip onFilter={(cls) => setFilterCls(cls)} />
      <CommandTree filterCls={filterCls} />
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
    </div>
  );
};

export default Index;
