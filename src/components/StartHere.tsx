import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

/** What people come to do, named by the task and not by the office */
const TASKS = [
  { title: "Find your county", note: "Governor, deputy governor and senator", to: "#counties-explorer" },
  { title: "Read the Constitution", note: "264 articles and 6 schedules, explained", to: "/constitution" },
  { title: "See who leads", note: "The offices of the state and who answers to whom", to: "#structure" },
  { title: "Check public pay", note: "What leaders and judges earn", to: "#salaries" },
  { title: "Follow the history", note: "Events, leaders and public works", to: "/history" },
  { title: "Find your MP", note: "Every seat in the National Assembly, by county", to: "#mca-explorer" },
];

const FACTS = [
  { number: "3", label: "Arms of Government" },
  { number: "47", label: "Counties" },
  { number: "100+", label: "Offices Mapped" },
  { number: "2010", label: "Constitution" },
];

const rowCls = "group flex items-center justify-between gap-4 py-4 border-b border-border text-kenya-green no-underline";

const StartHere = () => (
  <section className="pt-20 px-8 max-md:pt-14 max-md:px-5" id="start" aria-labelledby="start-here">
    <div className="max-w-[1100px] mx-auto">
      <h2 id="start-here" className="font-display leading-[1.1] mb-4" style={{ fontSize: "clamp(26px, 3.4vw, 40px)" }}>
        Start here
      </h2>
      <div className="grid md:grid-cols-2 md:gap-x-12">
        {TASKS.map(({ title, note, to }) => {
          const content = (
            <>
              <span>
                <span className="block font-display text-[20px] leading-tight group-hover:underline underline-offset-4">{title}</span>
                <span className="block mt-1 text-[15px] leading-snug text-fk-slate">{note}</span>
              </span>
              <ArrowRight aria-hidden size={24} className="shrink-0" />
            </>
          );
          return to.startsWith("/") ? (
            <Link key={to} to={to} className={rowCls}>{content}</Link>
          ) : (
            <a key={to} href={to} className={rowCls}>{content}</a>
          );
        })}
      </div>

      <dl className="grid grid-cols-2 sm:flex sm:gap-x-12 gap-y-5 mt-10">
        {FACTS.map(({ number, label }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-[14px] text-fk-slate">{label}</dt>
            <dd className="font-display text-[28px] leading-tight">{number}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

export default StartHere;
