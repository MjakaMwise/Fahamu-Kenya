import { useRef } from "react";
import { Link } from "react-router-dom";

const articles = [
  { ref: "Chapter 9 — Executive", text: "The President is the Head of State, Commander-in-Chief, and chairs the Cabinet. Executive authority derives from the people.", color: "hsl(var(--executive))", bg: "hsl(var(--executive-bg))" },
  { ref: "Chapter 8 — Legislature", text: "Parliament consists of the National Assembly and the Senate, with power to legislate, oversee the executive, and approve budgets.", color: "hsl(var(--legislature))", bg: "hsl(var(--legislature-bg))" },
  { ref: "Chapter 10 — Judiciary", text: "Courts are established under the Constitution, independent from political control, with the Supreme Court as the final arbiter.", color: "hsl(var(--judiciary))", bg: "hsl(var(--judiciary-bg))" },
  { ref: "Chapter 11 — Devolution", text: "47 County Governments exercise functions assigned by the Fourth Schedule, each with an elected Governor and County Assembly.", color: "hsl(var(--county))", bg: "hsl(var(--county-bg))" },
];

const Constitution = () => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <section className="py-[100px] px-8 bg-card max-md:py-16 max-md:px-5" id="constitution">
      <div ref={ref} className={``}>
        <div className="max-w-[1100px] mx-auto mb-10 [&>p]:max-w-[700px]">
          <div className="font-mono-custom text-[14px] font-medium text-kenya-green mb-4">Constitutional Foundation</div>
          <h2 className="font-display leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(26px, 3.4vw, 40px)" }}>
            Rooted in the<br />2010 Constitution
          </h2>
          <p className="text-[17px] text-fk-slate leading-relaxed">
            The Constitution creates the main offices on this platform, and Acts of Parliament create most of the rest. Here's the legal backbone.
          </p>
        </div>

        <div className="max-w-[1100px] mx-auto mb-8">
          <Link
            to="/constitution"
            className="inline-flex items-center gap-2 no-underline bg-kenya-green text-fk-white font-semibold px-6 py-3 rounded-pill hover:bg-[#004a00] transition-colors"
          >
            Explore Full Constitution →
          </Link>
        </div>
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 bg-card rounded-lg-custom overflow-hidden border border-fk-black/[0.06]">
          <div className="bg-kenya-green p-12 max-md:p-8 flex flex-col justify-center text-fk-white">
            <h3 className="font-display text-[28px] mb-4 leading-snug">The Supreme Law of Kenya</h3>
            <p className="text-[14.5px] leading-relaxed">
              The 2010 Constitution established a devolved system of government, separated powers, and created independent commissions to safeguard democracy. Nobody may exercise State power except as it allows (Article 2).
            </p>
          </div>
          <div className="p-10 max-md:p-6 flex flex-col gap-4">
            {articles.map((a) => (
              <div key={a.ref} className="p-4 px-5 rounded-lg" style={{ background: a.bg }}>
                <div className="font-mono-custom text-[14px] font-semibold mb-1" style={{ color: a.color }}>{a.ref}</div>
                <div className="text-[14px] text-fk-charcoal leading-relaxed">{a.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Constitution;
