/**
 * The relationship map of the database. Table and column names are fixed; the legend
 * labels are props so a translated page can supply its own.
 *
 * Arrows point from the table that holds the foreign key to the table it references.
 * Every table also carries business_id; those edges are left out to keep the map readable.
 */
type Group = "identity" | "catalog" | "scheduling" | "crm" | "activity"

const COLOR: Record<Group, string> = {
  identity: "var(--brand)",
  catalog: "oklch(0.7 0.15 165)",
  scheduling: "var(--amber-strong)",
  crm: "oklch(0.68 0.17 15)",
  activity: "oklch(0.62 0.03 260)",
}

const TABLES: { name: string; x: number; y: number; w: number; group: Group }[] = [
  { name: "sessions", x: 230, y: 24, w: 170, group: "identity" },
  { name: "notifications", x: 480, y: 24, w: 170, group: "activity" },
  { name: "audit_logs", x: 760, y: 24, w: 170, group: "activity" },
  { name: "businesses", x: 24, y: 124, w: 170, group: "identity" },
  { name: "users", x: 355, y: 124, w: 170, group: "identity" },
  { name: "breaks", x: 760, y: 96, w: 170, group: "scheduling" },
  { name: "timeoffs", x: 760, y: 164, w: 170, group: "scheduling" },
  { name: "service_user_assignments", x: 24, y: 236, w: 212, group: "catalog" },
  { name: "bookings", x: 355, y: 236, w: 170, group: "scheduling" },
  { name: "customers", x: 760, y: 236, w: 170, group: "crm" },
  { name: "services", x: 24, y: 340, w: 170, group: "catalog" },
  { name: "classes", x: 560, y: 340, w: 150, group: "catalog" },
  { name: "class_groups", x: 780, y: 340, w: 150, group: "catalog" },
  { name: "service_group_assignments", x: 24, y: 444, w: 220, group: "catalog" },
  { name: "service_groups", x: 390, y: 444, w: 150, group: "catalog" },
  { name: "class_group_assignments", x: 640, y: 444, w: 212, group: "catalog" },
  { name: "class_sessions", x: 355, y: 548, w: 170, group: "scheduling" },
  { name: "class_session_guests", x: 640, y: 548, w: 200, group: "scheduling" },
]

const EDGES: { d: string; label: string; lx: number; ly: number; anchor?: "start" | "middle" | "end" }[] = [
  { d: "M315 62 V93 H400 V122", label: "user_id", lx: 321, ly: 82 },
  { d: "M565 62 V93 H480 V122", label: "user_id", lx: 571, ly: 82 },
  { d: "M194 143 H353", label: "owner_id", lx: 274, ly: 137, anchor: "middle" },
  { d: "M760 115 H640 V135 H527", label: "user_id", lx: 700, ly: 109, anchor: "middle" },
  { d: "M760 183 H640 V151 H527", label: "user_id", lx: 700, ly: 198, anchor: "middle" },
  { d: "M440 236 V164", label: "user_id", lx: 447, ly: 204 },
  { d: "M525 255 H758", label: "customer_id", lx: 641, ly: 249, anchor: "middle" },
  { d: "M200 236 V200 H385 V164", label: "user_id", lx: 292, ly: 194, anchor: "middle" },
  { d: "M109 274 V338", label: "service_id", lx: 116, ly: 311 },
  { d: "M400 274 V359 H196", label: "service_id", lx: 298, ly: 353, anchor: "middle" },
  { d: "M109 444 V380", label: "service_id", lx: 116, ly: 416 },
  { d: "M244 463 H388", label: "service_group_id", lx: 316, ly: 457, anchor: "middle" },
  { d: "M680 444 V380", label: "class_id", lx: 674, ly: 416, anchor: "end" },
  { d: "M820 444 V380", label: "class_group_id", lx: 827, ly: 416 },
  { d: "M500 548 V522 H600 V380", label: "class_id", lx: 606, ly: 516 },
  { d: "M365 548 V522 H342 V152 H353", label: "user_id", lx: 336, ly: 516, anchor: "end" },
  { d: "M640 567 H527", label: "class_session_id", lx: 583, ly: 561, anchor: "middle" },
  { d: "M830 548 V522 H944 V255 H932", label: "customer_id", lx: 938, ly: 516, anchor: "end" },
]

export function Erd({
  label = "Database relationship map",
  identity = "Identity and tenancy",
  catalog = "Catalogue",
  scheduling = "Scheduling",
  crm = "Customers",
  activity = "Activity",
  note = "An arrow points from the table holding the foreign key to the table it references. Every table also carries business_id, which is not drawn.",
}: {
  label?: string
  identity?: string
  catalog?: string
  scheduling?: string
  crm?: string
  activity?: string
  note?: string
}) {
  const legend: [Group, string][] = [
    ["identity", identity],
    ["catalog", catalog],
    ["scheduling", scheduling],
    ["crm", crm],
    ["activity", activity],
  ]
  const mono = { fontFamily: "var(--font-mono), monospace" }

  return (
    <div>
      <div className="overflow-x-auto">
        <svg viewBox="0 0 954 606" role="img" aria-label={label} className="block h-auto w-full min-w-[720px]">
          <defs>
            <marker id="erd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--muted-foreground)" />
            </marker>
          </defs>

          <g fill="none" stroke="var(--muted-foreground)" strokeWidth={1.25} markerEnd="url(#erd-arrow)">
            {EDGES.map((edge) => (
              <path key={edge.d} d={edge.d} />
            ))}
          </g>

          {EDGES.map((edge) => (
            <text
              key={edge.d}
              x={edge.lx}
              y={edge.ly}
              fontSize={10}
              textAnchor={edge.anchor ?? "start"}
              fill="var(--muted-foreground)"
              stroke="var(--canvas)"
              strokeWidth={4}
              paintOrder="stroke"
              style={mono}
            >
              {edge.label}
            </text>
          ))}

          {TABLES.map((table) => (
            <g key={table.name}>
              <rect x={table.x} y={table.y} width={table.w} height={38} fill="var(--background)" stroke="var(--border)" />
              <rect x={table.x} y={table.y} width={4} height={38} fill={COLOR[table.group]} />
              <text x={table.x + 16} y={table.y + 24} fontSize={12.5} fontWeight={600} fill="var(--foreground)" style={mono}>
                {table.name}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <ul className="mt-4 flex list-none flex-wrap gap-x-5 gap-y-1.5 border-t p-0 pt-3">
        {legend.map(([group, text]) => (
          <li key={group} className="text-muted-foreground flex items-center gap-1.5 text-[11.5px]">
            <span className="size-2.5" style={{ background: COLOR[group] }} aria-hidden />
            {text}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-2 text-[11.5px] leading-relaxed">{note}</p>
    </div>
  )
}
