import { Outlet } from "react-router-dom";
import Sidebar from "./sidebar";
import { useAuth } from "../context/authcontext";

function Layout() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-50">

      <Sidebar />

      <main className="flex-1 min-w-0 p-8">

        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold">
              SmartLead CRM
            </h2>
            <p className="text-slate-500">
              Manage your business efficiently.
            </p>
          </div>

          <div className="bg-white border rounded-full px-4 py-2">
            {user?.name}
          </div>
        </header>

        <Outlet />

      </main>

    </div>
  );
}

export default Layout;