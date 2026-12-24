import { ReactNode, useEffect, useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

interface ReadingWindowProps {
  /** “Article 12” or “First Schedule” */
  name: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A window over the page that shows one article or schedule */
export default function ReadingWindow({ name, title, onClose, children }: ReadingWindowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const openedFrom = useRef<Element | null>(null);

  // A link in the text opens another article in the same window: start that one at its top
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [name]);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay
          ref={scrollRef}
          className="fixed inset-0 z-[10000] flex items-start justify-center pt-16 pb-10 px-4 bg-fk-black/70 backdrop-blur-sm overflow-y-auto"
        >
          <Dialog.Content
            aria-describedby={undefined}
            // Closing the window puts the keyboard focus back on the card or link that opened it
            onOpenAutoFocus={() => {
              openedFrom.current = document.activeElement;
            }}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              if (openedFrom.current instanceof HTMLElement) openedFrom.current.focus({ preventScroll: true });
            }}
            className="bg-card w-full max-w-[680px] rounded-xl shadow-fk-xl border border-border overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200 focus:outline-none"
          >
            <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-border">
              <div>
                <div className="font-mono-custom text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                  {name}
                </div>
                <Dialog.Title className="font-display text-[22px] text-foreground leading-tight">{title}</Dialog.Title>
              </div>
              <Dialog.Close
                className="ml-4 p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </Dialog.Close>
            </div>
            {children}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
