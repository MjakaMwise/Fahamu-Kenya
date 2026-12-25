import { Cloth, FlagRule } from "@/components/Cloth";

const Footer = () => {
  return (
    <footer className="on-dark bg-fk-black text-fk-white">
      <Cloth craft="beads" className="h-12" />
      <div className="max-w-[1100px] mx-auto px-8 pt-14 pb-8 max-md:px-5 xl:px-0">
        <div className="flex justify-between items-start mb-12 flex-wrap gap-8 max-md:flex-col">
          <div>
            <h3 className="font-display text-2xl text-fk-white mb-2">Fahamu Kenya</h3>
            <p className="max-w-[380px] leading-relaxed">
              A non-partisan civic awareness platform. No ads, no politics — just facts about your government, freely accessible to every Kenyan.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Explore</h4>
            <div className="flex flex-col gap-1">
              {[
                { label: "Command Structure", href: "#structure" },
                { label: "Salary Data", href: "#salaries" },
                { label: "Civic Quiz", href: "#quiz" },
                { label: "Constitution", href: "#constitution" },
                { label: "History", href: "#history" },
              ].map((link) => (
                <a key={link.href} href={link.href} className="text-fk-white underline underline-offset-4 py-1.5">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-4">Resources</h4>
            <div className="flex flex-col gap-1">
              {[
                { label: "Kenya Law Reform", href: "http://www.klrc.go.ke/" },
                { label: "SRC Official Site", href: "https://www.src.go.ke/" },
                { label: "Kenya Law", href: "http://kenyalaw.org/" },
              ].map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="text-fk-white underline underline-offset-4 py-1.5">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-fk-white/30 pt-6 flex justify-between items-center flex-wrap gap-3 text-[14px]">
          <span>© 2026 Fahamu Kenya — Open Civic Data</span>
        </div>
      </div>
      <FlagRule />
    </footer>
  );
};

export default Footer;
