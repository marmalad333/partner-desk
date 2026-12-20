import { forwardRef, useState } from "react"
import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts"
import { TIERS, type Region, type Tier } from "@/data"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { formatRegionList, type RegionCoverage } from "@/lib/dashboard"
import { cn } from "cn"

// Chart config keys can't contain spaces or dashes safely in CSS variables, so map tiers to keys.
const TIER_KEY: Record<Tier, string> = { "Full-service": "fullService", Referral: "referral", Host: "host" }

const config = {
  fullService: { label: "Full-service", color: "var(--chart-1)" },
  referral: { label: "Referral", color: "var(--chart-2)" },
  host: { label: "Host", color: "var(--chart-3)" },
} satisfies ChartConfig

const LEGEND_ORDER = TIERS.map((t) => TIER_KEY[t])

interface Props {
  coverage: RegionCoverage[]
  gaps: Region[]
}

const CoverageChart = forwardRef<HTMLHeadingElement, Props>(function CoverageChart(
  { coverage, gaps },
  headingRef,
) {
  const [showTable, setShowTable] = useState(false)
  const data = coverage.map((c) => ({
    label: c.label,
    total: c.total,
    ...Object.fromEntries(TIERS.map((t) => [TIER_KEY[t], c[t]])),
  }))

  return (
    <Card>
      <section aria-labelledby="coverage-heading" className="flex flex-col gap-3">
        <CardHeader>
          <h2
            id="coverage-heading"
            ref={headingRef}
            tabIndex={-1}
            className="scroll-mt-4 rounded-sm text-base font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Partner coverage by region
          </h2>
          <p className="text-sm text-muted-foreground">Partners per region, by tier</p>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {/* The chart is visual only; the table below carries the same numbers for assistive tech. */}
          <div aria-hidden="true">
            <ChartContainer config={config} className="aspect-auto h-80 w-full">
              <BarChart
                data={data}
                layout="vertical"
                accessibilityLayer={false}
                margin={{ left: 0, right: 28, top: 0, bottom: 0 }}
                barCategoryGap={4}
              >
                <YAxis
                  type="category"
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  width={76}
                  interval={0}
                />
                <XAxis type="number" hide allowDecimals={false} />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent />}
                />
                <ChartLegend
                  content={<ChartLegendContent />}
                  verticalAlign="top"
                  // Same order as the stacked segments, not alphabetical.
                  itemSorter={(item) => LEGEND_ORDER.indexOf(String(item.dataKey))}
                />
                {TIERS.map((t, i) => {
                  const key = TIER_KEY[t]
                  const last = i === TIERS.length - 1
                  return (
                    <Bar
                      key={key}
                      dataKey={key}
                      stackId="tiers"
                      fill={`var(--color-${key})`}
                      // A 2px card-colored edge keeps adjacent segments apart.
                      stroke="var(--color-card)"
                      strokeWidth={2}
                      radius={last ? [0, 4, 4, 0] : 0}
                      isAnimationActive={false}
                    >
                      {last && (
                        <LabelList
                          dataKey="total"
                          position="right"
                          className="fill-foreground tabular-nums"
                          fontSize={12}
                        />
                      )}
                    </Bar>
                  )
                })}
              </BarChart>
            </ChartContainer>
          </div>

          <p className="text-sm">
            <span className="font-medium">No Full-service partner:</span>{" "}
            {gaps.length ? formatRegionList(gaps) : "every region has one"}
          </p>

          <div>
            <Button
              variant="outline"
              size="sm"
              aria-expanded={showTable}
              aria-controls="coverage-table"
              onClick={() => setShowTable((s) => !s)}
            >
              {showTable ? "Hide numbers" : "Show numbers"}
            </Button>
          </div>

          {/* Always in the accessibility tree; shown on screen on request. */}
          {/* sr-only goes on a wrapper: a table ignores its 1px width and would still widen the page. */}
          <div id="coverage-table" className={cn(!showTable && "sr-only")}>
            <table className="w-full text-sm tabular-nums">
              <caption className="sr-only">Partners per region, by tier</caption>
              <thead>
                <tr className="border-b">
                  <th scope="col" className="h-10 px-2 text-left font-medium">Region</th>
                  {TIERS.map((t) => (
                    <th key={t} scope="col" className="h-10 px-2 text-left font-medium">{t}</th>
                  ))}
                  <th scope="col" className="h-10 px-2 text-left font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {coverage.map((c) => (
                  <tr key={c.region} className="border-b last:border-0">
                    <th scope="row" className="h-10 px-2 text-left font-normal">Region {c.region}</th>
                    {TIERS.map((t) => (
                      <td key={t} className="h-10 px-2 text-left">{c[t]}</td>
                    ))}
                    <td className="h-10 px-2 text-left">{c.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </section>
    </Card>
  )
})

export default CoverageChart
