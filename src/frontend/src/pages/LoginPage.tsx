import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "@tanstack/react-router";
import { Coins, Shield, TrendingDown, Zap } from "lucide-react";
import { useEffect } from "react";

const FEATURES = [
  {
    icon: <Zap className="w-5 h-5 text-primary" />,
    title: "Raise Your CryptoPet",
    desc: "Feed, play, and sleep to level up your unique digital companion.",
  },
  {
    icon: <Coins className="w-5 h-5 text-accent" />,
    title: "$PET Token Economy",
    desc: "Earn and spend $PET in the marketplace. Every transaction burns tokens.",
  },
  {
    icon: <TrendingDown className="w-5 h-5 text-chart-3" />,
    title: "Deflationary Protocol",
    desc: "5% tax on every trade: 2% $PET burned + 3% ICP converted to Cycles.",
  },
  {
    icon: <Shield className="w-5 h-5 text-chart-2" />,
    title: "100% On-Chain",
    desc: "All pet data and transactions live on the Internet Computer forever.",
  },
];

export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: "/game" });
    }
  }, [isAuthenticated, navigate]);

  return (
    <div
      className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12"
      data-ocid="login.page"
    >
      {/* Hero */}
      <div className="text-center mb-12 max-w-xl">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-sm bg-primary/10 border border-primary/30 flex items-center justify-center glow-neon-cyan">
              <img
                src="/assets/generated/crypto-pet-fox.dim_400x400.png"
                alt="CryptoPet mascot"
                className="w-20 h-20 object-contain"
                style={{ imageRendering: "pixelated" }}
              />
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary animate-pulse" />
          </div>
        </div>

        <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-3">
          Crypto<span className="text-primary">Pets</span>
        </h1>
        <p className="text-muted-foreground text-lg leading-relaxed">
          The first 100% on-chain virtual pet game with a{" "}
          <span className="text-primary font-semibold">deflationary</span>{" "}
          buyback &amp; burn economy.
        </p>
      </div>

      {/* Feature grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl w-full mb-10">
        {FEATURES.map((f, i) => (
          <div
            key={f.title}
            className="bg-card border border-border rounded-sm p-4 flex gap-3 items-start hover:border-primary/40 transition-smooth"
            data-ocid={`login.feature.item.${i + 1}`}
          >
            <div className="mt-0.5 shrink-0">{f.icon}</div>
            <div>
              <p className="font-display text-sm font-semibold text-foreground mb-1">
                {f.title}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {f.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Login CTA */}
      <Button
        size="lg"
        onClick={login}
        disabled={isLoading}
        className="glow-neon-cyan px-10 font-display font-bold tracking-wide text-base"
        data-ocid="login.login_button"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
            Connecting...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Login with Internet Identity
          </span>
        )}
      </Button>

      <p className="mt-4 text-xs text-muted-foreground">
        Secure, decentralized authentication. No passwords, no email.
      </p>

      {/* Tokenomics footnote */}
      <div className="mt-10 max-w-md w-full border border-border rounded-sm p-4 bg-card/50">
        <p className="text-xs text-muted-foreground text-center font-mono">
          <span className="text-primary">2%</span> $PET Burned ·{" "}
          <span className="text-accent">3%</span> ICP → Cycles ·{" "}
          <span className="text-chart-3">95%</span> Treasury on every tx
        </p>
      </div>
    </div>
  );
}
