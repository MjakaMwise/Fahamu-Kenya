import { useRef, useState, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { ChevronDown, Search } from "lucide-react";
import { matchesSearch } from "@/lib/government";

interface CountyOption {
  name: string;
  /** Small text at the end of the row, such as the number of seats */
  detail: string;
  /** Other words that find the county, such as the name of its governor */
  keywords?: string;
}

interface CountySelectProps {
  icon: ReactNode;
  options: CountyOption[];
  /** The name of the chosen option */
  chosen?: string;
  /** What the closed list shows: the choice, or an invitation to choose */
  label: string;
  onChoose: (name: string) => void;
}

/** The space between the button and the list */
const GAP = 8;

/** A list of counties that opens under its button, with a search box */
const CountySelect = ({ icon, options, chosen, label, onChoose }: CountySelectProps) => {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const found = options.filter(({ name, keywords }) => matchesSearch(query, name, keywords));

  const show = (next: boolean) => {
    setOpen(next);
    setQuery("");
  };

  return (
    <Popover.Root open={open} onOpenChange={show}>
      <Popover.Trigger
        ref={trigger}
        className="mb-8 scroll-mt-4 flex w-full items-center gap-3 text-left bg-card border border-border rounded-lg-custom px-5 py-4 cursor-pointer shadow-fk-sm hover:shadow-fk-md transition-all"
      >
        {icon}
        <span className={`flex-1 text-[15px] font-body ${chosen ? "text-foreground font-semibold" : "text-muted-foreground"}`}>
          {label}
        </span>
        <ChevronDown size={18} className={`text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          aria-label="Counties"
          align="start"
          sideOffset={GAP}
          // The list always opens downwards. If it would end below the screen, the page scrolls to make room
          avoidCollisions={false}
          onOpenAutoFocus={({ currentTarget }) => {
            const room = window.innerHeight - trigger.current.getBoundingClientRect().bottom;
            if (room < GAP + (currentTarget as HTMLElement).offsetHeight) trigger.current.scrollIntoView();
          }}
          className="z-50 w-[var(--radix-popover-trigger-width)] bg-card border border-border rounded-lg-custom shadow-fk-xl overflow-hidden focus:outline-none"
        >
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
            <Search size={16} className="text-muted-foreground" />
            <input
              type="text"
              aria-label="Search counties"
              placeholder="Search counties…"
              className="border-none bg-transparent font-body text-sm outline-none w-full text-foreground placeholder:text-muted-foreground"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="max-h-[280px] overflow-y-auto">
            {found.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">No counties found</div>
            ) : (
              found.map(({ name, detail }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    onChoose(name);
                    show(false);
                  }}
                  className={`w-full text-left px-5 py-3 flex items-center justify-between text-sm font-body transition-colors hover:bg-accent/50 ${name === chosen ? "bg-accent font-semibold" : ""}`}
                >
                  <span className="text-foreground">{name}</span>
                  <span className="text-[11px] text-muted-foreground font-mono">{detail}</span>
                </button>
              ))
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default CountySelect;
