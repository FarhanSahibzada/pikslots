/**
 * The dependency graph of the workspace packages. Package names are fixed; the
 * captions are props so a translated page can supply its own.
 */
export function PackageGraph({
  ui = "SvelteKit app: dashboard and booking pages",
  api = "NestJS REST API, workers and realtime",
  domain = "Entities, use cases, repository interfaces",
  shared = "Endpoint paths and API types",
  datetime = "Time zone helpers (Luxon)",
  group = "Used by both sides",
  label = "Package dependency graph",
}: {
  ui?: string
  api?: string
  domain?: string
  shared?: string
  datetime?: string
  group?: string
  label?: string
}) {
  const node = (x: number, y: number, width: number, name: string, caption: string, filled = false) => (
    <g>
      <rect x={x} y={y} width={width} height={66} fill={filled ? "var(--brand-700)" : "var(--background)"} stroke={filled ? "none" : "var(--border)"} />
      {!filled ? <rect x={x} y={y} width={3} height={66} fill="var(--brand)" /> : null}
      <text x={x + 16} y={y + 28} fontSize={13.5} fontWeight={600} fill={filled ? "#fff" : "var(--foreground)"} style={{ fontFamily: "var(--font-mono), monospace" }}>
        {name}
      </text>
      <foreignObject x={x + 16} y={y + 34} width={width - 28} height={30}>
        <p style={{ fontSize: 10.5, lineHeight: "13px", margin: 0, color: filled ? "rgb(255 255 255 / 0.8)" : "var(--muted-foreground)" }}>{caption}</p>
      </foreignObject>
    </g>
  )

  return (
    <div className="overflow-x-auto">
      <svg viewBox="0 0 760 320" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[760px] min-w-[560px]">
        <defs>
          <marker id="pkg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--brand)" />
          </marker>
        </defs>

        <rect x={28} y={186} width={424} height={116} fill="var(--brand-soft)" stroke="var(--brand-line)" strokeDasharray="4 4" />
        <text x={40} y={204} fontSize={10} fontWeight={600} letterSpacing="0.12em" fill="var(--brand)" style={{ fontFamily: "var(--font-mono), monospace", textTransform: "uppercase" }}>
          {group}
        </text>

        <g fill="none" stroke="var(--brand)" strokeWidth={1.5} markerEnd="url(#pkg-arrow)">
          <path d="M170 86 V184" />
          <path d="M530 86 V136 H330 V184" />
          <path d="M650 86 V216" />
        </g>

        {node(60, 20, 240, "packages/ui", ui)}
        {node(470, 20, 262, "packages/api", api)}
        {node(44, 220, 190, "packages/shared", shared)}
        {node(246, 220, 190, "packages/datetime", datetime)}
        {node(470, 220, 262, "packages/domain", domain, true)}
      </svg>
    </div>
  )
}
