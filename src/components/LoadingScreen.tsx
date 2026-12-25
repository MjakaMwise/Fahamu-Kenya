import { Cloth } from "@/components/Cloth";
import { useEffect, useState } from "react";

interface LoadingScreenProps {
  onDone: () => void;
}

const LoadingScreen = ({ onDone }: LoadingScreenProps) => {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Animate the progress bar over ~2 seconds then trigger fade-out
    const start = performance.now();
    const duration = 2200;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);

      if (pct < 100) {
        requestAnimationFrame(tick);
      } else {
        setFading(true);
        setTimeout(onDone, 500); // wait for fade-out animation
      }
    };

    requestAnimationFrame(tick);
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-fk-black px-6"
      style={{
        transition: "opacity 0.5s ease",
        opacity: fading ? 0 : 1,
        pointerEvents: fading ? "none" : "auto",
      }}
    >
            <div className="font-display text-[28px] text-white mb-8">Fahamu Kenya</div>

      {/* Tagline */}
      <p className="font-mono text-[14px] text-white/80 mb-8">
        Loading civic data…
      </p>

      {/* Progress bar */}
      <div className="w-full max-w-[480px] h-6 bg-white/10 overflow-hidden mb-10">
        <div
          className="h-full overflow-hidden"
          style={{ width: `${progress}%`, transition: "width 0.05s linear" }}
        >
          <Cloth craft="beads" className="h-6 min-w-[480px]" />
        </div>
      </div>

      {/* Disclaimer box */}
      <div className="max-w-[480px] text-center">
        <div className="font-mono text-[14px] text-white/80 mb-3">
          Data Disclaimer
        </div>
        <p className="text-[14px] text-white/80 leading-relaxed">
          The information on this platform comes from Kenyan government websites, official
          gazette notices, Parliament records, the Salaries &amp; Remuneration Commission (SRC)
          and, for some office-holders, press reports. Data is provided for civic awareness
          purposes only. While we strive for accuracy, figures may not reflect the most
          recent changes. Always verify with official government sources.
        </p>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-4">
          {["parliament.go.ke", "src.go.ke", "president.go.ke", "judiciary.go.ke"].map((src) => (
            <span key={src} className="font-mono text-[14px] text-white/80">{src}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
