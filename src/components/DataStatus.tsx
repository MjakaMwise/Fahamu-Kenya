interface DataStatusProps {
  failed: boolean;
  onRetry: () => void;
}

/** Stands in for a section's content until its data arrives, and offers another try if it does not */
const DataStatus = ({ failed, onRetry }: DataStatusProps) => (
  <div role="status" className="py-10 text-center text-[15px] text-muted-foreground">
    {failed ? (
      <>
        The data did not load. Check your connection, then{" "}
        <button type="button" onClick={onRetry} className="font-semibold underline cursor-pointer">
          try again
        </button>
        .
      </>
    ) : (
      "Loading data…"
    )}
  </div>
);

export default DataStatus;
