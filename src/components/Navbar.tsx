import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { FlagRule } from "@/components/Cloth";

const navLinks = [
  { label: "Why It Matters", href: "#why" },
  { label: "Structure", href: "#structure" },
  { label: "Salaries", href: "#salaries" },
  { label: "Finance", href: "#finance" },
  { label: "Counties", href: "#counties-explorer" },
  { label: "MPs & MCAs", href: "#mca-explorer" },
  { label: "Quiz", href: "#quiz" },
  { label: "Constitution", href: "/constitution" },
  { label: "History", href: "/history" },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav aria-label="Main" className="fixed top-0 left-0 right-0 z-[1000] bg-fk-white">
      <div className="flex items-center justify-between gap-4 px-8 max-md:px-5 h-[60px]">
      <a href="#" className="no-underline text-fk-black font-display text-[20px] whitespace-nowrap">
          Fahamu Kenya
      </a>

      <ul className="hidden xl:flex items-center gap-6 list-none">
        {navLinks.map((link) => (
          <li key={link.href}>
            {link.href.startsWith("/") ? (
              <Link
                to={link.href}
                className="no-underline whitespace-nowrap text-fk-black text-[15px] font-semibold py-2.5 hover:underline decoration-kenya-red decoration-[3px] underline-offset-[6px]"
              >
                {link.label}
              </Link>
            ) : (
              <a
                href={link.href}
                className="no-underline whitespace-nowrap text-fk-black text-[15px] font-semibold py-2.5 hover:underline decoration-kenya-red decoration-[3px] underline-offset-[6px]"
              >
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>

      <button
        className="xl:hidden bg-transparent border-none cursor-pointer p-2"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Menu"
        aria-expanded={mobileOpen}
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      </div>
      <FlagRule />

      {mobileOpen && (
        <div className="absolute top-full left-0 right-0 bg-fk-white border-b border-border px-5 py-2 max-h-[calc(100dvh-74px)] overflow-y-auto xl:hidden">
          <ul className="list-none flex flex-col">
            {navLinks.map((link) => (
              <li key={link.href}>
                {link.href.startsWith("/") ? (
                  <Link
                    to={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block no-underline text-fk-black font-semibold px-2 py-3 border-b border-border hover:bg-accent"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block no-underline text-fk-black font-semibold px-2 py-3 border-b border-border hover:bg-accent"
                  >
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
