import { useEffect, useState } from "react";
import { Users, UserCheck, TrendingUp, Target } from "lucide-react";
import API from "../services/api";

function Dashboard() {
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    API.get("/leads")
      .then(({ data }) => setLeads(data))
      .catch(console.error);
  }, []);

  const converted = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  const interested = leads.filter(
    (lead) => lead.status === "Interested"
  ).length;

  const stats = [
    {
      title: "Total Leads",
      value: leads.length,
      icon: Users
    },
    {
      title: "Converted",
      value: converted,
      icon: UserCheck
    },
    {
      title: "Interested",
      value: interested,
      icon: TrendingUp
    },
    {
      title: "Conversion Rate",
      value: `${leads.length
        ? ((converted / leads.length) * 100).toFixed(1)
        : 0}%`,
      icon: Target
    }
  ];

  return (
    <div>

      <h1 className="text-3xl font-bold mb-2">
        Dashboard
      </h1>

      <p className="text-slate-500 mb-8">
        Welcome to your SmartLead workspace.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white border p-6 rounded-xl"
            >
              <div className="flex justify-between">
                <p className="text-slate-500">{item.title}</p>
                <Icon className="text-blue-600" />
              </div>

              <h2 className="text-3xl font-bold mt-5">
                {item.value}
              </h2>
            </div>
          );
        })}

      </div>

      <div className="bg-white border rounded-xl p-6 mt-8">

        <h2 className="font-bold text-xl mb-5">
          Recent Leads
        </h2>

        {leads.slice(0, 5).map((lead) => (
          <div
            key={lead._id}
            className="flex justify-between gap-3 border-b py-4"
          >
            <div>
              <p className="font-semibold">{lead.name}</p>
              <p className="text-sm text-slate-500">
                {lead.email}
              </p>
            </div>

            <span className="text-blue-600 text-sm">
              {lead.status}
            </span>
          </div>
        ))}

        {leads.length === 0 && (
          <p className="text-slate-500">
            No leads available yet.
          </p>
        )}

      </div>

    </div>
  );
}

export default Dashboard;