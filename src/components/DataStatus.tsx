/** Stands in for a section's content until the data file has loaded, and explains when it could not be loaded */
const DataStatus = ({ loading, className = "" }: { loading: boolean; className?: string }) => (
  <p className={`text-center ${className}`}>
    {loading ? "Loading data…" : "The data could not be loaded. Check your connection and reload the page."}
  </p>
);

export default DataStatus;
