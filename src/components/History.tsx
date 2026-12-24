import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HistoryLine from "@/components/HistoryLine";

/** Five of the turning points in the timeline of the history page */
const TURNING_POINTS = [
  { year: "1895", text: "Britain declares the East Africa Protectorate", era: "colonial" },
  { year: "1952", text: "Britain declares a state of emergency", era: "struggle" },
  { year: "1963", text: "Kenya becomes independent", era: "kenyatta" },
  { year: "1991", text: "The one-party law is repealed", era: "moi" },
  { year: "2010", text: "Kenya adopts a new constitution", era: "kibaki" },
];

const PARTS = [
  { title: "What happened", text: "A timeline from the first people to the present", to: "/history" },
  { title: "Who led", text: "Who has held the main public offices since 1963, and what they did", to: "/history/offices" },
  { title: "What was built", text: "Roads, power, water, schools, hospitals and other services, then and now", to: "/history/services" },
];

const History = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-[100px] px-8 max-md:py-16 max-md:px-5" id="history">
      <div ref={ref} className={`max-w-[1000px] mx-auto transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[30px]"}`}>
        <h2 className="font-display leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(32px, 4.5vw, 52px)" }}>
          How Kenya got here
        </h2>
        <p className="text-[17px] text-fk-slate leading-relaxed max-w-[620px]">
          What happened, who held public office, and what the country has built since independence. Every entry links to its source.
        </p>

        <ol className="mt-14 grid md:grid-cols-5">
          {TURNING_POINTS.map(({ year, text, era }, i) => (
            <li key={year} className="relative pl-7 pb-8 last:pb-0 md:pl-0 md:pt-7 md:pb-0 md:pr-6">
              <HistoryLine independent={i >= 2} className="md:hidden left-0 top-2 bottom-[-8px]" />
              <HistoryLine across independent={i >= 2} className="max-md:hidden top-0 left-0 right-0" />
              <span
                aria-hidden
                className={`absolute rounded-full border-2 border-background left-1 md:left-0 -translate-x-1/2 md:translate-x-0 md:top-1 -translate-y-1/2 top-3 ${
                  year === "1963" ? "w-[22px] h-[22px] bg-kenya-red" : "w-[15px] h-[15px] bg-fk-charcoal"
                }`}
              />
              <Link to={`/history#era-${era}`} className="group block no-underline">
                <span className="block font-display text-[26px] leading-none text-fk-charcoal group-hover:text-kenya-green transition-colors">
                  {year}
                </span>
                <span className="block mt-2 text-[14px] leading-snug text-fk-slate group-hover:text-fk-charcoal transition-colors">
                  {text}
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid md:grid-cols-3 gap-6">
          {PARTS.map(({ title, text, to }) => (
            <Link
              key={to}
              to={to}
              className="group block no-underline border-t-[3px] border-fk-charcoal pt-3.5 hover:border-kenya-green transition-colors"
            >
              <span className="font-display text-[24px] text-fk-charcoal group-hover:text-kenya-green transition-colors">
                {title}&nbsp;→
              </span>
              <span className="block mt-1 text-[14.5px] leading-relaxed text-fk-slate">{text}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default History;
