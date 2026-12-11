import { CalendarDays, LogOut, Ticket } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-bold text-slate-950">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-600 text-white">
            <Ticket size={19} />
          </span>
          Evently
        </Link>
        <nav className="flex items-center gap-1 text-sm font-semibold">
          <NavLink to="/" className="hidden rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 sm:block">
            Discover
          </NavLink>
          {user && (
            <>
              <NavLink to="/bookings" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">
                <CalendarDays className="mr-1 inline" size={16} />
                My bookings
              </NavLink>
              {user.role === "ADMIN" && (
                <NavLink to="/admin" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">
                  Admin
                </NavLink>
              )}
            </>
          )}
          {user ? (
            <button onClick={logout} className="ml-1 inline-flex items-center gap-1 rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">Login</Link>
              <Link to="/register" className="rounded-lg bg-violet-600 px-4 py-2 text-white hover:bg-violet-700">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
