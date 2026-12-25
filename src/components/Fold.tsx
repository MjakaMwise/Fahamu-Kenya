import { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

interface FoldProps {
  label: string;
  open: boolean;
  children: ReactNode;
}

/** A long list that stays folded until someone opens it, searches, or follows a link to its section */
export default function Fold({ label, open, children }: FoldProps) {
  return (
    <details open={open} className="group mt-4">
      <summary className="list-none [&::-webkit-details-marker]:hidden w-fit flex items-start gap-1.5 cursor-pointer select-none text-[14px] font-semibold leading-snug text-kenya-green hover:text-kenya-green transition-colors">
        <ChevronRight
          size={15}
          aria-hidden
          className="shrink-0 mt-[2px] transition-transform duration-150 group-open:rotate-90"
        />
        {label}
      </summary>
      {children}
    </details>
  );
}
