import { DeflationDashboard } from "@/components/DeflationDashboard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useGetWallet } from "@/hooks/useBackend";
import { Link } from "@tanstack/react-router";
import { Coins, LogOut, Zap } from "lucide-react";
import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

function TokenBadge({
  icon,
  label,
  value,
  color,
}: {
  icon: ReactNode;
  label: string;
  value: string | undefined;
  color: string;
}) {
  return (
    <div
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm border ${color} bg-card/80`}
    >
      {icon}
      <span className="text-xs font-mono text-muted-foreground">{label}</span>
      {value !== undefined ? (
        <span className="text-xs font-mono font-semibold text-foreground">
          {value}
        </span>
      ) : (
        <Skeleton className="h-3 w-10" />
      )}
    </div>
  );
}

export function Layout({ children }: LayoutProps) {
  const { isAuthenticated, logout } = useAuth();
  const { data: wallet } = useGetWallet();

  const petBalance = wallet
    ? Number(wallet.petBalance).toLocaleString()
    : undefined;
  const icpBalance = wallet
    ? (Number(wallet.icpBalance) / 1e8).toFixed(2)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Branding */}
          <Link
            to="/"
            className="flex items-center gap-2 hover:opacity-80 transition-smooth"
            data-ocid="header.link"
          >
            <div className="w-8 h-8 rounded-sm bg-primary/20 border border-primary/40 flex items-center justify-center glow-neon-cyan">
              <span className="text-sm">🐾</span>
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-foreground">
              Crypto<span className="text-primary">Pets</span>
            </span>
          </Link>

          {/* Nav tabs - only show when authenticated */}
          {isAuthenticated && (
            <nav className="hidden md:flex items-center gap-1">
              <Link
                to="/game"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-sm hover:bg-muted/50 transition-smooth [&.active]:text-primary [&.active]:bg-primary/10"
                data-ocid="nav.game_tab"
              >
                🎮 Game
              </Link>
              <Link
                to="/marketplace"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-sm hover:bg-muted/50 transition-smooth [&.active]:text-primary [&.active]:bg-primary/10"
                data-ocid="nav.marketplace_tab"
              >
                🛒 Marketplace
              </Link>
            </nav>
          )}

          {/* Right — balances + logout */}
          {isAuthenticated && (
            <div className="flex items-center gap-2">
              <TokenBadge
                icon={<Zap className="w-3 h-3 text-primary" />}
                label="$PET"
                value={petBalance}
                color="border-primary/30"
              />
              <TokenBadge
                icon={<Coins className="w-3 h-3 text-accent" />}
                label="ICP"
                value={icpBalance}
                color="border-accent/30"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="text-muted-foreground hover:text-destructive transition-smooth"
                data-ocid="header.logout_button"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 bg-background">
        {children}
        {isAuthenticated && (
          <div className="max-w-7xl mx-auto px-4 pb-8">
            <DeflationDashboard />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-card/60 border-t border-border py-4">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
