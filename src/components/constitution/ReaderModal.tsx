import { type ReactNode, useEffect, useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Highlight } from "@/components/Highlight";
import { useReturnFocus } from "@/hooks/useReturnFocus";

interface ReaderModalProps {
  /** "Article 12" or "First Schedule" */
  name: string;
  title: string;
  explanation?: string;
  query: string;
  onClose: () => void;
  children: ReactNode;
}

/** A window that shows one article or schedule in larger type, with its explanation in full */
export function ReaderModal({ name, title, explanation, query, onClose, children }: ReaderModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const returnFocus = useReturnFocus();

  // A link in the text can open another article in the same window: start that one at its top
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [name]);

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay
          ref={scrollRef}
          className="fixed inset-0 z-[10000] flex items-start justify-center pt-16 pb-10 px-4 bg-fk-black/70 backdrop-blur-sm overflow-y-auto"
        >
          <Dialog.Content
            {...(explanation ? {} : { "aria-describedby": undefined })}
            {...returnFocus}
            className="bg-card w-full max-w-[680px] rounded-lg border border-border overflow-hidden"
          >
            <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-border">
              <Dialog.Title className="font-display text-[22px] text-foreground leading-tight">
                <span className="block font-mono-custom text-[14px] font-semibold text-muted-foreground mb-1">
                  {name}
                </span>
                <Highlight text={title} query={query} />
              </Dialog.Title>
              <Dialog.Close
                className="ml-4 p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </Dialog.Close>
            </div>

            {explanation && (
              <div className="mx-6 mt-5 p-4 bg-accent border border-border rounded-lg">
                <div className="font-mono-custom text-[14px] font-semibold text-kenya-green mb-1.5">
                  Plain Language
                </div>
                <Dialog.Description className="text-[16px] text-foreground leading-relaxed">
                  <Highlight text={explanation} query={query} />
                </Dialog.Description>
              </div>
            )}

            <div className="px-6 py-5 space-y-3">{children}</div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
