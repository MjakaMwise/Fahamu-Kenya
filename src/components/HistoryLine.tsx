interface HistoryLineProps {
  /** After independence the thread takes the colours of the flag */
  independent: boolean;
  /** From left to right instead of from top to bottom */
  across?: boolean;
  /** Its place and its length */
  className?: string;
}

const flag = (direction: string) =>
  `linear-gradient(to ${direction}, hsl(var(--kenya-black)) 0 2px, white 2px 3px, hsl(var(--kenya-red)) 3px 5px, white 5px 6px, hsl(var(--kenya-green)) 6px 8px)`;

const thread = (direction: string) =>
  `linear-gradient(to ${direction}, transparent 3px, hsl(var(--charcoal) / 0.35) 3px 5px, transparent 5px)`;

/** The line through the events of the history, 8px thick */
export default function HistoryLine({ independent, across, className = "" }: HistoryLineProps) {
  const direction = across ? "bottom" : "right";
  return (
    <span
      aria-hidden
      className={`absolute ${across ? "h-2" : "w-2"} ${className}`}
      style={{ background: independent ? flag(direction) : thread(direction) }}
    />
  );
}
