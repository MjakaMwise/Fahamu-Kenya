import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Search } from "lucide-react";
import DataStatus from "@/components/DataStatus";
import { useGovernmentData, payRange, Office } from "@/hooks/useGovernmentData";

interface TreeNode {
  id: string;
  cls: string;
  pos: string;
  name: string;
  sal?: string;
  children: TreeNode[];
}

const armCls: Record<string, string> = {
  executive: "ex", legislature: "leg", judiciary: "jud", security: "sec", county: "cty", field_admin: "adm", independent: "ind",
};

const colorMap: Record<string, string> = { ex: "#2E7D32", leg: "#1565C0", jud: "#6A1B9A", sec: "#C62828", cty: "#00695C", adm: "#EF6C00", ind: "#558B2F" };
const bgMap: Record<string, string> = { ex: "#E8F5E9", leg: "#E3F2FD", jud: "#F3E5F5", sec: "#FFEBEE", cty: "#E0F2F1", adm: "#FFF3E0", ind: "#F1F8E9" };

const legendItems = [
  { cls: "all", color: "#888", label: "All" },
  { cls: "ex", color: "#2E7D32", label: "Executive" },
  { cls: "leg", color: "#1565C0", label: "Legislature" },
  { cls: "jud", color: "#6A1B9A", label: "Judiciary" },
  { cls: "sec", color: "#C62828", label: "Security" },
  { cls: "cty", color: "#00695C", label: "County" },
  { cls: "adm", color: "#EF6C00", label: "Administration" },
  { cls: "ind", color: "#558B2F", label: "Independent" },
];

/** The pay next to a name. `tree_pay` holds only the words around the figure, such as "Speaker: {pay}". */
function payText(office: Office): string | undefined {
  const pay = payRange(office);
  if (!pay) return office.tree_pay;
  const low = `KSh ${pay.low.toLocaleString("en-KE")}`;
  const full = pay.high > pay.low ? `${low}–${pay.high.toLocaleString("en-KE")}` : low;
  return (office.tree_pay ?? "{pay}").replace("{pay}", `${full}/mo`).replace("{from}", `${low}/mo`);
}

/** Turns an office in the data file, with the offices under it, into a row of the tree */
function toNode(office: Office, parent?: Office): TreeNode {
  // The pay on the Cabinet row says "each", so it is not repeated on every Cabinet Secretary
  const shownOnParent = parent?.tree_pay?.endsWith(" each") && parent.salary_ksh_monthly_gross === office.salary_ksh_monthly_gross;
  return {
    id: office.id,
    cls: armCls[office.arm],
    pos: office.tree_label ?? office.position.replace(/^CS — /, "").replace(/ and /g, " & "),
    name: office.tree_caption ?? office.tree_name ?? office.current_officeholder.replace(/^Chair: ([^;]+).*/, "$1"),
    sal: shownOnParent ? undefined : payText(office),
    children: office.children.filter((child) => !child.tree_hidden).map((child) => toNode(child, office)),
  };
}

const NodeComponent = ({ node, openNodes, toggle, searchQuery, filterCls }: {
  node: TreeNode;
  openNodes: Set<string>;
  toggle: (id: string) => void;
  searchQuery: string;
  filterCls: string;
}) => {
  const hasCh = node.children.length > 0;
  const isOpen = openNodes.has(node.id);
  const c = colorMap[node.cls] || "#444";
  const bg = bgMap[node.cls] || "#F5F5F5";

  const searchText = `${node.pos} ${node.name} ${node.sal || ""}`.toLowerCase();
  const matchesSearch = !searchQuery || searchText.includes(searchQuery.toLowerCase());
  const matchesFilter = filterCls === "all" || node.cls === filterCls;

  const hasMatchingDescendant = useCallback((n: TreeNode): boolean => {
    const text = `${n.pos} ${n.name} ${n.sal || ""}`.toLowerCase();
    if (searchQuery && text.includes(searchQuery.toLowerCase())) return true;
    if (filterCls !== "all" && n.cls === filterCls) return true;
    return n.children.some(ch => hasMatchingDescendant(ch));
  }, [searchQuery, filterCls]);

  const shouldShow = matchesSearch && matchesFilter || hasMatchingDescendant(node);
  if (!shouldShow && (searchQuery || filterCls !== "all")) return null;

  return (
    <div className="relative pl-[22px]">
      <div className="absolute left-[7px] top-0 bottom-0 border-l-[1.5px] border-fk-sand" />
      <div
        className="flex items-start gap-2 py-1 cursor-pointer relative rounded-sm hover:bg-fk-black/[0.02]"
        onClick={() => hasCh && toggle(node.id)}
      >
        <div className="absolute left-[-15px] top-[14px] w-[15px] border-t-[1.5px] border-fk-sand" />
        {hasCh ? (
          <span
            className={`w-5 h-5 rounded-[5px] flex items-center justify-center text-[10px] shrink-0 mt-0.5 border-[1.5px] cursor-pointer transition-all duration-200 hover:scale-110 ${
              isOpen ? "text-fk-white" : ""
            }`}
            style={{
              color: isOpen ? undefined : c,
              borderColor: c,
              background: isOpen ? c : "transparent",
            }}
          >
            <span style={isOpen ? { filter: "invert(1)" } : {}}>{isOpen ? "▼" : "▶"}</span>
          </span>
        ) : (
          <span className="w-5 shrink-0" />
        )}
        <div>
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill text-[12.5px] font-semibold whitespace-nowrap border transition-all duration-200 hover:opacity-85 hover:translate-x-0.5"
            style={{ background: bg, color: c, borderColor: c }}
          >
            {node.pos}
          </span>
          <div className="text-[11.5px] text-fk-slate pt-1 leading-relaxed max-w-[320px]">
            {node.name}
            {node.sal && <span className="font-mono-custom text-[10.5px] text-muted-foreground whitespace-nowrap"> · {node.sal}</span>}
          </div>
        </div>
      </div>
      {hasCh && isOpen && (
        <div>
          {node.children.map(ch => (
            <NodeComponent key={ch.id} node={ch} openNodes={openNodes} toggle={toggle} searchQuery={searchQuery} filterCls={filterCls} />
          ))}
        </div>
      )}
    </div>
  );
};

const openAtFirst = ["president", "cabinet", "national_security_council", "parliament", "judiciary", "county_governments", "independent_offices"];

interface CommandTreeProps {
  filterCls?: string;
}

const CommandTree = ({ filterCls: externalFilter }: CommandTreeProps) => {
  const { tree, asOf, loading } = useGovernmentData();
  const data = useMemo(() => tree && toNode(tree), [tree]);
  const [openNodes, setOpenNodes] = useState<Set<string>>(() => new Set(openAtFirst));
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCls, setFilterCls] = useState("all");
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (externalFilter) {
      setFilterCls(externalFilter);
      ref.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [externalFilter]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const toggle = (id: string) => {
    setOpenNodes(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    if (!data) return;
    const ids = new Set<string>();
    const collect = (n: TreeNode) => { ids.add(n.id); n.children.forEach(collect); };
    collect(data);
    setOpenNodes(ids);
  };

  const collapseAll = () => setOpenNodes(new Set(["president"]));

  const c = colorMap.ex;
  const checked = asOf && ` Checked ${asOf.replace(/^\d+ /, "")}.`; // "24 December 2026" → "December 2026"

  return (
    <section className="py-[100px] px-8 bg-card max-md:py-16 max-md:px-5" id="structure" ref={ref}>
      <div className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[30px]"}`}>
        <div className="text-center max-w-[700px] mx-auto mb-16">
          <div className="font-mono-custom text-xs font-medium uppercase tracking-[.12em] text-kenya-green mb-4">Interactive Explorer</div>
          <h2 className="font-display leading-[1.1] tracking-tight mb-5" style={{ fontSize: "clamp(32px, 4.5vw, 52px)" }}>
            The Full<br />Command Tree
          </h2>
          <p className="text-[17px] text-fk-slate leading-relaxed">
            {`Click any office to expand. Search by name, position, or ministry. Every level of governance — mapped.${checked}`}
          </p>
        </div>

        <div className="max-w-[1000px] mx-auto bg-card rounded-lg-custom border border-fk-black/[0.06] shadow-fk-lg overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between p-4 px-6 border-b border-fk-black/[0.06] flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-background border border-fk-sand rounded-pill px-4 py-2 flex-1 max-w-[360px] focus-within:border-kenya-green focus-within:ring-[3px] focus-within:ring-kenya-green/[0.08] transition-all max-md:max-w-full">
              <Search size={16} className="text-muted-foreground shrink-0" />
              <input
                type="text"
                placeholder="Search leaders, offices, ministries…"
                className="border-none bg-transparent font-body text-sm outline-none w-full text-foreground placeholder:text-muted-foreground"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-1.5 max-[480px]:hidden">
              <button onClick={expandAll} className="px-3.5 py-[7px] rounded-pill border border-fk-sand bg-card text-[12.5px] font-medium text-fk-slate cursor-pointer transition-all hover:bg-fk-charcoal hover:text-fk-white hover:border-fk-charcoal">
                Expand All
              </button>
              <button onClick={collapseAll} className="px-3.5 py-[7px] rounded-pill border border-fk-sand bg-card text-[12.5px] font-medium text-fk-slate cursor-pointer transition-all hover:bg-fk-charcoal hover:text-fk-white hover:border-fk-charcoal">
                Collapse All
              </button>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 px-6 py-3.5 border-b border-fk-black/[0.04] bg-fk-black/[0.01]">
            {legendItems.map(item => (
              <button
                key={item.cls}
                onClick={() => setFilterCls(item.cls)}
                className={`flex items-center gap-1.5 text-xs text-fk-slate cursor-pointer px-2.5 py-[3px] pl-[3px] rounded-pill transition-all hover:bg-fk-black/[0.04] ${filterCls === item.cls ? "bg-fk-black/[0.06] font-semibold" : ""}`}
              >
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.color }} />
                {item.label}
              </button>
            ))}
          </div>

          {/* Tree body */}
          <div className="p-4 px-6 max-h-[70vh] overflow-y-auto tree-scroll max-md:px-4">
            {!data ? (
              <DataStatus loading={loading} className="h-[calc(70vh-2rem)] text-fk-slate" />
            ) : (
              <div>
                <div className="flex items-center gap-2.5 py-2 pb-3 cursor-pointer" onClick={() => toggle(data.id)}>
                  <span
                    className="w-5 h-5 rounded-[5px] flex items-center justify-center text-[10px] shrink-0 border-[1.5px]"
                    style={{ color: c, borderColor: c, background: openNodes.has(data.id) ? c : "transparent" }}
                  >
                    <span style={openNodes.has(data.id) ? { filter: "invert(1)" } : {}}>{openNodes.has(data.id) ? "▼" : "▶"}</span>
                  </span>
                  <span className="px-[18px] py-2 rounded-pill text-[15px] font-bold inline-flex items-center gap-2 border-[1.5px]" style={{ borderColor: c, color: c, background: "#C8E6C9" }}>
                    {data.pos}
                  </span>
                  <span className="text-[13px] text-fk-slate">
                    {data.name} <span className="font-mono-custom text-[10.5px] text-muted-foreground">· {data.sal}</span>
                  </span>
                </div>
                {openNodes.has(data.id) && (
                  <div>
                    {data.children.map(ch => (
                      <NodeComponent key={ch.id} node={ch} openNodes={openNodes} toggle={toggle} searchQuery={searchQuery} filterCls={filterCls} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CommandTree;
