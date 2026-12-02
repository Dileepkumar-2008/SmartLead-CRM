import { useEffect, useState } from "react";
import API from "../services/api";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import {
  Users,
  UserCheck,
  Target,
  CalendarCheck,
  RefreshCw
} from "lucide-react";

const COLORS = [
  "#2563eb",
  "#06b6d4",
  "#f59e0b",
  "#16a34a",
  "#ef4444"
];

function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      const response = await API.get("/analytics");

      setData(response.data);
      setError("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-slate-500">
          Loading analytics...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border rounded-xl p-8 text-center">
        <p className="text-red-600 mb-4">{error}</p>

        <button
          onClick={fetchAnalytics}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!data) return null;

  const { summary } = data;

  // STATISTICS CARDS
  const cards = [
    {
      title: "Total Leads",
      value: summary.totalLeads,
      icon: Users,
      color: "text-blue-600"
    },
    {
      title: "Total Customers",
      value: summary.totalCustomers,
      icon: UserCheck,
      color: "text-green-600"
    },
    {
      title: "Converted Leads",
      value: summary.convertedLeads,
      icon: Target,
      color: "text-purple-600"
    },
    {
      title: "Conversion Rate",
      value: `${summary.conversionRate}%`,
      icon: CalendarCheck,
      color: "text-orange-600"
    }
  ];

  return (
    <div className="space-y-7">

      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Analytics
          </h1>

          <p className="text-slate-500 mt-2">
            Track your business performance and growth.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-2 border bg-white px-4 py-3 rounded-lg hover:bg-slate-50"
        >
          <RefreshCw size={17} />
          Refresh Data
        </button>

      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white border rounded-xl p-5"
            >

              <div className="flex justify-between items-center">

                <p className="text-slate-500">
                  {card.title}
                </p>

                <Icon className={card.color} size={23} />

              </div>

              <h2 className="text-3xl font-bold mt-5">
                {card.value}
              </h2>

            </div>
          );
        })}

      </div>

      {/* MONTHLY LEADS AND STATUS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* MONTHLY CHART */}
        <div className="bg-white border rounded-xl p-5">

          <h2 className="text-lg font-bold mb-5">
            Monthly Lead Generation
          </h2>

          <div className="h-72">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart data={data.monthlyLeads}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis dataKey="month" />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Bar
                  dataKey="leads"
                  name="Leads"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* STATUS CHART */}
        <div className="bg-white border rounded-xl p-5">

          <h2 className="text-lg font-bold mb-5">
            Lead Status Distribution
          </h2>

          <div className="h-72">

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={data.statusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >

                  {data.statusDistribution.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}

                </Pie>

                <Tooltip />

                <Legend />

              </PieChart>

            </ResponsiveContainer>

          </div>

        </div>

      </div>

      {/* LEAD SOURCES AND FOLLOWUPS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* SOURCES */}
        <div className="bg-white border rounded-xl p-5">

          <h2 className="text-lg font-bold mb-5">
            Lead Sources
          </h2>

          {data.leadSources.length === 0 ? (
            <p className="text-slate-500 py-10 text-center">
              No lead source data available.
            </p>
          ) : (

            <div className="h-72">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={data.leadSources}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >

                    {data.leadSources.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}

                  </Pie>

                  <Tooltip />
                  <Legend />

                </PieChart>

              </ResponsiveContainer>

            </div>

          )}

        </div>

        {/* FOLLOWUP PERFORMANCE */}
        <div className="bg-white border rounded-xl p-5">

          <h2 className="text-lg font-bold mb-5">
            Follow-up Performance
          </h2>

          <div className="space-y-7 mt-8">

            {data.followUpPerformance.map((item) => {

              const percentage = summary.totalFollowUps
                ? (item.value / summary.totalFollowUps) * 100
                : 0;

              const color =
                item.name === "Completed"
                  ? "bg-green-500"
                  : item.name === "Overdue"
                  ? "bg-red-500"
                  : "bg-blue-500";

              return (

                <div key={item.name}>

                  <div className="flex justify-between mb-2">

                    <span className="font-medium text-slate-700">
                      {item.name}
                    </span>

                    <span className="font-bold">
                      {item.value}
                    </span>

                  </div>

                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">

                    <div
                      className={`${color} h-full rounded-full`}
                      style={{ width: `${percentage}%` }}
                    />

                  </div>

                </div>

              );
            })}

          </div>

        </div>

      </div>

      {/* RECENT LEADS */}
      <div className="bg-white border rounded-xl overflow-x-auto">

        <div className="p-5">

          <h2 className="text-lg font-bold">
            Recent Leads
          </h2>

          <p className="text-slate-500 text-sm mt-1">
            Latest five leads added to your CRM.
          </p>

        </div>

        <table className="w-full min-w-[650px] text-left">

          <thead className="bg-slate-100">

            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Company</th>
              <th className="p-4">Source</th>
              <th className="p-4">Status</th>
              <th className="p-4">Created</th>
            </tr>

          </thead>

          <tbody>

            {data.recentLeads.length === 0 ? (

              <tr>
                <td colSpan="5" className="text-center p-8 text-slate-500">
                  No leads available.
                </td>
              </tr>

            ) : (

              data.recentLeads.map((lead) => (

                <tr key={lead._id} className="border-t">

                  <td className="p-4 font-semibold">
                    {lead.name}
                  </td>

                  <td className="p-4">
                    {lead.company || "-"}
                  </td>

                  <td className="p-4">
                    {lead.source || "Unknown"}
                  </td>

                  <td className="p-4">
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                      {lead.status}
                    </span>
                  </td>

                  <td className="p-4 text-slate-500">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

      {/* FOOTER */}
      <p className="text-sm text-slate-400 text-center">
        SmartLead CRM Analytics • Data from your MongoDB database
      </p>

    </div>
  );
}

export default Analytics;