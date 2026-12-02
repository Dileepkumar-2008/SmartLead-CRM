import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserRound,
  CalendarDays,
  BarChart3,
  Settings,
  LogOut
} from "lucide-react";

import { useAuth } from "../context/authcontext";

function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Leads", path: "/leads", icon: Users },
    { name: "Customers", path: "/customers", icon: UserRound },
    { name: "Follow-ups", path: "/followups", icon: CalendarDays },
    { name: "Analytics", path: "/analytics", icon: BarChart3 },
    { name: "Settings", path: "/settings", icon: Settings }
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-5 flex flex-col">

      <h1 className="text-2xl font-bold text-blue-400 mb-10">
        SmartLead
      </h1>

      <nav className="space-y-2">

        {links.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                }`
              }
            >
              <Icon size={20} />
              {item.name}
            </NavLink>
          );
        })}

      </nav>

      <button
        onClick={handleLogout}
        className="mt-auto flex items-center gap-3 p-3 text-red-300 hover:bg-slate-800 rounded-lg"
      >
        <LogOut size={20} />
        Logout
      </button>

    </aside>
  );
}

export default Sidebar;