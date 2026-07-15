import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Upload,
  Search,
  Building2,
  BarChart3,
  Settings,
} from "lucide-react";

const menu = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Upload", path: "/upload", icon: Upload },
  { name: "Search", path: "/search", icon: Search },
  { name: "Colleges", path: "/colleges", icon: Building2 },
  { name: "Analytics", path: "/analytics", icon: BarChart3 },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-900 text-white p-5">
      <h1 className="text-xl font-bold mb-8">
        Lead Intelligence
      </h1>

      <nav className="space-y-2">
        {menu.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg ${
                  isActive ? "bg-blue-600" : "hover:bg-slate-800"
                }`
              }
            >
              <Icon size={20} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}