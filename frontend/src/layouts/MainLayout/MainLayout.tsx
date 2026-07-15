import { Outlet } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar.tsx";

export default function MainLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="flex-1 bg-slate-100 p-6">
        <Outlet />
      </main>
    </div>
  );
}


