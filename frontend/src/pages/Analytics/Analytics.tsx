import { useEffect, useState } from "react";
import {
  BarChart3,
  Building2,
  GraduationCap,
  Mail,
  Target,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  getAnalyticsStats,
  type AnalyticsResponse,
} from "../../services/analyticsService";

const PIE_COLORS = [
  "#2563eb",
  "#7c3aed",
  "#059669",
  "#d97706",
  "#dc2626",
  "#0891b2",
];

export default function Analytics() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const response = await getAnalyticsStats();
        setData(response);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load analytics"
        );
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-8">
        Loading analytics...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-600">
        {error || "Analytics data unavailable"}
      </div>
    );
  }

  const cards = [
    {
      title: "Total Colleges",
      value: data.summary.total_colleges.toLocaleString(),
      icon: Building2,
    },
    {
      title: "Total Students",
      value: data.summary.total_students.toLocaleString(),
      icon: GraduationCap,
    },
    {
      title: "Average ICP Score",
      value: data.summary.average_icp_score.toFixed(1),
      icon: Target,
    },
    {
      title: "Email Coverage",
      value: `${data.summary.email_coverage.toFixed(1)}%`,
      icon: Mail,
    },
  ];

  return (
    <div className="space-y-7">
      <section>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3">
            <BarChart3 className="h-6 w-6 text-blue-600" />
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Analytics
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Insights from college lead data.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-blue-50 p-3">
                  <Icon className="h-6 w-6 text-blue-600" />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {card.title}
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {card.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <ChartCard title="Colleges by State">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.colleges_by_state}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={80}
              />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="value"
                fill="#2563eb"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="ICP Tier Distribution">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data.tier_distribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {data.tier_distribution.map((item, index) => (
                  <Cell
                    key={item.name}
                    fill={PIE_COLORS[index % PIE_COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Institution Type Distribution">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.type_distribution}
              layout="vertical"
              margin={{ left: 30 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} />
              <YAxis
                dataKey="name"
                type="category"
                width={100}
                tick={{ fontSize: 12 }}
              />
              <Tooltip />
              <Bar
                dataKey="value"
                fill="#7c3aed"
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Average Students by State">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.average_students_by_state}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={80}
              />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="value"
                fill="#059669"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>
    </div>
  );
}

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
}

function ChartCard({ title, children }: ChartCardProps) {
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-lg font-semibold text-slate-900">
        {title}
      </h2>

      <div className="h-[350px]">{children}</div>
    </div>
  );
}