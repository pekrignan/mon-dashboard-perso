"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/chart";
import type { Month } from "@/lib/dashboard";
import { formatDay, formatEuros } from "@/lib/format";

const config = {
  income: { label: "Revenus", color: "var(--chart-1)" },
  expense: { label: "Dépenses", color: "var(--chart-2)" },
} satisfies ChartConfig;

const compact = new Intl.NumberFormat("fr-FR", { notation: "compact" });

export function BudgetChart({ data }: { data: Month[] }) {
  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <BarChart data={data} barGap={2} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickFormatter={(month: string) => formatDay(month, { month: "short" })}
        />
        <YAxis
          width={56}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value: number) => `${compact.format(value)} €`}
        />
        <ChartTooltip
          content={({ active, payload }) => {
            const row = payload?.[0]?.payload as Month | undefined;
            if (!active || !row) return null;
            return (
              <div className="grid gap-1 rounded-lg border bg-background px-2.5 py-1.5 text-xs shadow-xl">
                <p className="font-medium">
                  {formatDay(row.month, { month: "long", year: "numeric" })}
                </p>
                {(["income", "expense"] as const).map((key) => (
                  <p key={key} className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-[2px]"
                      style={{ background: config[key].color }}
                    />
                    <span className="text-muted-foreground">
                      {config[key].label}
                    </span>
                    <span className="ml-auto font-medium tabular-nums">
                      {formatEuros(row[key])}
                    </span>
                  </p>
                ))}
              </div>
            );
          }}
        />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar
          dataKey="income"
          fill="var(--color-income)"
          maxBarSize={24}
          radius={[4, 4, 0, 0]}
        />
        <Bar
          dataKey="expense"
          fill="var(--color-expense)"
          maxBarSize={24}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ChartContainer>
  );
}
