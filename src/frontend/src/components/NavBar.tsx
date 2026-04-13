import { Button } from "@/components/ui/button";
import { useGetOrCreateUser } from "@/hooks/useCurrentUser";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { LogIn, LogOut, Printer, User } from "lucide-react";

const NAV_LINKS = [
  { to: "/upload", label: "New Order" },
  { to: "/orders", label: "My Orders" },
  { to: "/shop", label: "Shop Dashboard" },
];

export function NavBar() {
  const { identity, login, clear, isLoginSuccess } = useInternetIdentity();
  const queryClient = useQueryClient();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const isAuthenticated = !!identity;
  const isLoggingIn = !isLoginSuccess && !isAuthenticated;

  // Auto-create user record on first login
  useGetOrCreateUser();

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : "";
        if (msg.includes("already authenticated")) {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const shortPrincipal = identity
    ? `${identity.getPrincipal().toString().slice(0, 8)}...`
    : null;

  return (
    <header
      className="sticky top-0 z-50 bg-card border-b border-border shadow-xs"
      data-ocid="nav-header"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 group"
            data-ocid="nav-logo"
          >
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <Printer className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold text-lg text-foreground tracking-tight">
              Snap<span className="text-primary">Copy</span>
            </span>
          </Link>

          {/* Nav links */}
          <nav
            className="hidden md:flex items-center gap-1"
            data-ocid="nav-links"
          >
            {NAV_LINKS.map((link) => {
              const isActive = currentPath === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                  data-ocid={`nav-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Auth */}
          <div className="flex items-center gap-2">
            {isAuthenticated && shortPrincipal && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground px-2.5 py-1.5 bg-muted rounded-md">
                <User className="w-3 h-3" />
                <span className="font-mono">{shortPrincipal}</span>
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleAuth}
              disabled={isLoggingIn}
              className="gap-1.5"
              data-ocid="nav-auth-btn"
            >
              {isAuthenticated ? (
                <>
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {isLoggingIn ? "Signing in..." : "Sign In"}
                  </span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden border-t border-border bg-card">
        <div className="flex overflow-x-auto">
          {NAV_LINKS.map((link) => {
            const isActive = currentPath === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex-1 min-w-0 py-2.5 px-3 text-xs font-medium text-center transition-colors duration-150 ${
                  isActive
                    ? "text-primary border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
