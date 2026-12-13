import { LogOut, Shield, Ticket } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) =>
    location.pathname === path
      ? "text-accent-primary"
      : "text-text-muted hover:text-text-primary";

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-border-default bg-bg-base/80 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-6 h-full flex items-center justify-between">
        <Link
          to="/"
          className="text-lg font-semibold tracking-tight text-text-primary hover:text-accent-primary transition-colors"
        >
          EventHub
        </Link>

        <nav className="flex items-center gap-5">
          <Link
            to="/"
            className={`text-sm font-medium transition-colors ${isActive("/")}`}
          >
            Events
          </Link>

          {user && (
            <Link
              to="/bookings"
              className={`text-sm font-medium transition-colors flex items-center gap-1.5 ${isActive("/bookings")}`}
            >
              <Ticket className="h-4 w-4" />
              My Bookings
            </Link>
          )}

          {user?.role === "ADMIN" && (
            <Link
              to="/admin"
              className={`text-sm font-medium transition-colors flex items-center gap-1.5 ${isActive("/admin")}`}
            >
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          )}

          {user ? (
            <button
              onClick={logout}
              className="text-sm font-medium text-text-muted hover:text-text-primary transition-colors flex items-center gap-1.5"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className={`text-sm font-medium transition-colors ${isActive("/login")}`}
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
