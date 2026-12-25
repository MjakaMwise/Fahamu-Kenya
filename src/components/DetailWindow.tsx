import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Banknote, X, type LucideIcon } from "lucide-react";
import { useReturnFocus } from "@/hooks/useReturnFocus";
import { asParagraph, formatNumber, formatPay, officePay, type Office } from "@/lib/government";

interface DetailWindowProps {
  title: string;
  subtitle: string;
  /** Short facts under the title, such as the county and the party */
  tags: string[];
  /** The initials of a person */
  badge?: string;
  /** CSS background of the header, dark enough for white text */
  background: string;
  onClose: () => void;
  children: ReactNode;
}

/** A window with everything the site knows about one office or person */
export function DetailWindow({ title, subtitle, tags, badge, background, onClose, children }: DetailWindowProps) {
  const returnFocus = useReturnFocus();

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-fk-black/70 backdrop-blur-sm">
          {/* The header stays put while the text scrolls. On a very low screen it would leave no room for the
              text, so there the whole window scrolls */}
          <Dialog.Content
            {...returnFocus}
            className="flex max-h-full w-full max-w-[520px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-fk-xl focus:outline-none animate-in fade-in slide-in-from-bottom-4 duration-200 [@media(max-height:480px)]:block [@media(max-height:480px)]:overflow-y-auto"
          >
            <div className="relative shrink-0 px-6 pt-6 pb-5 text-white" style={{ background }}>
              <Dialog.Close
                aria-label="Close"
                className="absolute right-3 top-3 rounded-full p-2 text-white/85 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X size={18} />
              </Dialog.Close>

              {badge && (
                <div aria-hidden className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-[18px] mb-3 select-none">
                  {badge}
                </div>
              )}

              <Dialog.Title className="pr-8 font-display text-[20px] leading-tight mb-1">{title}</Dialog.Title>
              <Dialog.Description className="pr-8 text-white/85 text-[13px] font-mono">{subtitle}</Dialog.Description>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {tags.map((tag) => (
                    <span key={tag} className="bg-white/15 text-[11px] font-mono px-2.5 py-1 rounded-full">{tag}</span>
                  ))}
                </div>
              )}
            </div>

            {/* tabIndex lets the arrow keys scroll the text */}
            <div
              tabIndex={0}
              role="region"
              aria-label="Details"
              className="overflow-y-auto rounded-b-xl px-6 py-5 space-y-5 text-[13.5px] text-foreground leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-kenya-green"
            >
              {children}
            </div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface DetailSectionProps {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}

export const DetailSection = ({ icon: Icon, title, children }: DetailSectionProps) => (
  <section>
    <h3 className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[.1em] text-fk-slate mb-2">
      <Icon size={12} />
      {title}
    </h3>
    {children}
  </section>
);

/** A short fact needs no full stop, unless it runs to a second sentence */
const asFact = (text: string) => (/\. [A-Z]/.test(text) ? asParagraph(text) : text);

/** Short facts side by side, such as the term and the day someone took office */
export const DetailFacts = ({ facts }: { facts: { icon: LucideIcon; title: string; text: string }[] }) => (
  <div className="grid grid-cols-2 gap-3 max-[480px]:grid-cols-1">
    {facts.map(({ icon, title, text }) => (
      <div key={title} className="bg-muted/40 rounded-lg border border-border p-3">
        <DetailSection icon={icon} title={title}>
          <p className="text-[13px] font-medium">{asFact(text)}</p>
        </DetailSection>
      </div>
    ))}
  </div>
);

const PAY_LABELS = { gross: "Gross pay", basic: "Basic pay, before allowances", stipend: "Stipend" };

/** What an office pays each month, with the parts that make it up and the source. Nothing for a group without pay of its own */
export const PaySection = ({ office }: { office: Office }) => {
  const pay = officePay(office);
  const { salary_for: whom, salary_note: note, salary_breakdown: parts, salary_source: source } = office;
  if (!pay && !note) return null;

  const rows = parts
    ? [
        { label: "Basic pay", amount: parts.basic },
        { label: "House allowance", amount: parts.house_allowance },
        { label: "Market adjustment", amount: parts.market_adjustment },
      ]
    : [];

  return (
    <DetailSection
      icon={Banknote}
      title={whom ? `Monthly pay of ${whom.startsWith("each") ? "" : "the "}${whom}` : "Monthly pay"}
    >
      {pay ? (
        <dl className="bg-muted/40 rounded-lg border border-border overflow-hidden divide-y divide-border">
          {rows.map(({ label, amount }) => (
            <div key={label} className="flex items-center justify-between gap-4 px-4 py-3">
              <dt className="text-[12px] text-fk-slate">{label}</dt>
              <dd className="font-mono text-[13px]">KSh {formatNumber(amount)}</dd>
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-x-4 px-4 py-3 bg-kenya-green/5">
            <dt className="text-[12px] font-semibold">{PAY_LABELS[pay.kind]}</dt>
            <dd className="font-mono text-[15px] font-bold text-kenya-green text-right">{formatPay(pay)}</dd>
            {note && <dd className="basis-full text-[12px] text-fk-slate first-letter:uppercase">{note}</dd>}
          </div>
        </dl>
      ) : (
        <p>{asParagraph(note)}</p>
      )}
      {source && <p className="text-[11px] text-fk-slate mt-1.5">Source: {asParagraph(source)}</p>}
    </DetailSection>
  );
};
