import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useBuyItem, useGetWallet } from "@/hooks/useBackend";
import { MarketplaceItem } from "@/types/game";
import { Navigate } from "@tanstack/react-router";
import {
  Coins,
  Flame,
  Shield,
  ShoppingCart,
  Sparkles,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

// ─── Item Definitions ────────────────────────────────────────────────────────

interface ItemDef {
  id: MarketplaceItem;
  name: string;
  emoji: string;
  description: string;
  effect: string;
  costPet: number | null;
  costIcp: number | null;
  glowColor: string;
  borderColor: string;
  badgeVariant: "default" | "secondary" | "outline";
  badgeLabel: string;
  Icon: typeof Flame;
}

const ITEMS: ItemDef[] = [
  {
    id: MarketplaceItem.PremiumKibble,
    name: "Premium Kibble",
    emoji: "🍖",
    description:
      "High-grade nutrient pack formulated for crypto-enhanced organisms.",
    effect: "Reduces Hunger by 40",
    costPet: 20,
    costIcp: null,
    glowColor: "hover:shadow-[0_0_24px_oklch(0.72_0.22_145/0.5)]",
    borderColor:
      "border-[oklch(0.72_0.22_145/0.4)] hover:border-[oklch(0.72_0.22_145/0.8)]",
    badgeVariant: "default",
    badgeLabel: "FOOD",
    Icon: Flame,
  },
  {
    id: MarketplaceItem.LaserPointer,
    name: "Laser Pointer",
    emoji: "🔮",
    description:
      "Quantum-entangled photon emitter. Keeps pets entertained for hours.",
    effect: "Increases Happiness by 30",
    costPet: 50,
    costIcp: null,
    glowColor: "hover:shadow-[0_0_24px_oklch(0.72_0.22_220/0.5)]",
    borderColor:
      "border-[oklch(0.72_0.22_220/0.4)] hover:border-[oklch(0.72_0.22_220/0.8)]",
    badgeVariant: "secondary",
    badgeLabel: "TOY",
    Icon: Sparkles,
  },
  {
    id: MarketplaceItem.HealthPotion,
    name: "Health Potion",
    emoji: "⚗️",
    description:
      "Nano-bot infusion that instantly restores all vital systems to peak condition.",
    effect: "Maxes out all stats instantly",
    costPet: null,
    costIcp: 0.1,
    glowColor: "hover:shadow-[0_0_24px_oklch(0.68_0.28_300/0.5)]",
    borderColor:
      "border-[oklch(0.68_0.28_300/0.4)] hover:border-[oklch(0.68_0.28_300/0.8)]",
    badgeVariant: "outline",
    badgeLabel: "RARE",
    Icon: Shield,
  },
];

// ─── Transaction Log Pill ─────────────────────────────────────────────────────

interface TxPillProps {
  label: string;
  percent: string;
  color: string;
  item: string;
  timestamp: number;
}

function TxPill({ label, percent, color, item, timestamp }: TxPillProps) {
  const time = new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-sm bg-muted/30 border border-border text-xs font-mono"
    >
      <span className="text-muted-foreground">{time}</span>
      <span className="text-foreground truncate max-w-[120px]">{item}</span>
      <span className={`font-semibold ${color}`}>{percent}</span>
      <span className="text-muted-foreground">{label}</span>
    </motion.div>
  );
}

// ─── Wallet Bar ───────────────────────────────────────────────────────────────

function WalletBar() {
  const { data: wallet, isLoading } = useGetWallet();

  const petBalance = wallet ? Number(wallet.petBalance) : null;
  const icpBalance = wallet ? Number(wallet.icpBalance) / 1e8 : null;

  return (
    <div
      className="flex flex-wrap items-center gap-3 px-4 py-3 rounded-sm bg-card border border-border"
      data-ocid="marketplace.wallet_bar"
    >
      <div className="flex items-center gap-1.5">
        <Zap className="w-4 h-4 text-primary" />
        <span className="text-xs font-mono text-muted-foreground">
          $PET Balance
        </span>
        {isLoading ? (
          <Skeleton className="h-4 w-16" />
        ) : (
          <span
            className="text-sm font-mono font-bold text-primary"
            data-ocid="marketplace.pet_balance"
          >
            {petBalance?.toLocaleString() ?? "0"}
          </span>
        )}
      </div>
      <Separator orientation="vertical" className="h-4" />
      <div className="flex items-center gap-1.5">
        <Coins className="w-4 h-4 text-accent" />
        <span className="text-xs font-mono text-muted-foreground">
          ICP Balance
        </span>
        {isLoading ? (
          <Skeleton className="h-4 w-16" />
        ) : (
          <span
            className="text-sm font-mono font-bold text-accent"
            data-ocid="marketplace.icp_balance"
          >
            {icpBalance?.toFixed(4) ?? "0.0000"} ICP
          </span>
        )}
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        <Flame className="w-3.5 h-3.5 text-destructive" />
        <span className="text-xs font-mono text-muted-foreground">
          5% Protocol Tax · 2% $PET Burn · 3% ICP→Cycles
        </span>
      </div>
    </div>
  );
}

// ─── Item Card ────────────────────────────────────────────────────────────────

interface TxEntry {
  id: number;
  item: string;
  label2: string;
  label3: string;
  timestamp: number;
}

interface ItemCardProps {
  item: ItemDef;
  petBalance: number;
  icpBalance: number;
  isPending: boolean;
  onBuy: (item: MarketplaceItem) => void;
}

function ItemCard({
  item,
  petBalance,
  icpBalance,
  isPending,
  onBuy,
}: ItemCardProps) {
  const canAfford =
    item.costPet !== null
      ? petBalance >= item.costPet
      : icpBalance >= (item.costIcp ?? 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className={`relative flex flex-col gap-4 p-5 rounded-sm bg-card border transition-all duration-300 cursor-default
        ${item.borderColor} ${item.glowColor}`}
      data-ocid={`marketplace.item.${item.id.toLowerCase()}`}
    >
      {/* Badge */}
      <div className="absolute top-3 right-3">
        <Badge variant={item.badgeVariant} className="font-mono text-[10px]">
          {item.badgeLabel}
        </Badge>
      </div>

      {/* Icon + Name */}
      <div className="flex items-start gap-3">
        <div
          className="w-14 h-14 rounded-sm bg-muted/40 border border-border flex items-center justify-center text-3xl shrink-0"
          style={{ imageRendering: "pixelated" }}
        >
          {item.emoji}
        </div>
        <div className="min-w-0">
          <h3 className="font-display font-bold text-foreground text-base leading-tight">
            {item.name}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      {/* Effect */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-sm bg-muted/20 border border-border">
        <item.Icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        <span className="text-xs font-mono text-foreground">{item.effect}</span>
      </div>

      {/* Cost + Buy */}
      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-1.5">
          {item.costPet !== null ? (
            <>
              <Zap className="w-4 h-4 text-primary" />
              <span className="font-mono font-bold text-primary text-lg">
                {item.costPet}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                $PET
              </span>
            </>
          ) : (
            <>
              <Coins className="w-4 h-4 text-accent" />
              <span className="font-mono font-bold text-accent text-lg">
                {item.costIcp}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                ICP
              </span>
            </>
          )}
        </div>
        <Button
          type="button"
          size="sm"
          disabled={!canAfford || isPending}
          onClick={() => onBuy(item.id)}
          className="font-mono text-xs gap-1.5"
          data-ocid={`marketplace.buy_button.${item.id.toLowerCase()}`}
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          {isPending ? "Buying…" : canAfford ? "Buy" : "Insufficient"}
        </Button>
      </div>

      {!canAfford && (
        <p className="text-[10px] font-mono text-destructive text-right -mt-2">
          Need{" "}
          {item.costPet !== null
            ? `${item.costPet} $PET`
            : `${item.costIcp} ICP`}
        </p>
      )}
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MarketplacePage() {
  const { isAuthenticated } = useAuth();
  const { data: wallet } = useGetWallet();
  const buyItem = useBuyItem();
  const [txLog, setTxLog] = useState<TxEntry[]>([]);

  if (!isAuthenticated) return <Navigate to="/" />;

  const petBalance = wallet ? Number(wallet.petBalance) : 0;
  const icpBalance = wallet ? Number(wallet.icpBalance) / 1e8 : 0;

  function handleBuy(itemId: MarketplaceItem) {
    const def = ITEMS.find((i) => i.id === itemId)!;
    buyItem.mutate(itemId, {
      onSuccess: (result) => {
        if ("Err" in result) {
          toast.error(result.Err, { duration: 4000 });
          return;
        }
        // Success toast with item effect
        toast.success(`${def.emoji} ${def.name} purchased!`, {
          description: def.effect,
          duration: 5000,
        });
        // Add 2 tx log entries (2% burn + 3% burn split)
        const now = Date.now();
        const cost = def.costPet ?? (def.costIcp ?? 0) * 100;
        setTxLog((prev) => [
          {
            id: now,
            item: def.name,
            label2: "Token Burn Split",
            label3: "ICP→Cycles Split",
            timestamp: now,
          },
          ...prev.slice(0, 9),
        ]);
        // Extra cycles entry
        setTimeout(() => {
          setTxLog((prev) => [
            {
              id: now + 1,
              item: def.name,
              label2: "Token Burn Split",
              label3: "ICP→Cycles Split",
              timestamp: now + 50,
            },
            ...prev.slice(0, 9),
          ]);
        }, 300);
        // Silence unused var warning
        void cost;
      },
      onError: (err) => {
        toast.error(err.message ?? "Purchase failed", { duration: 4000 });
      },
    });
  }

  return (
    <div
      className="max-w-5xl mx-auto px-4 py-8 space-y-6"
      data-ocid="marketplace.page"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground tracking-tight">
            🛒 Marketplace
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Equip your pet with rare items. 5% protocol tax on every
            transaction.
          </p>
        </div>
        <Badge
          variant="outline"
          className="font-mono text-xs border-primary/40 text-primary"
        >
          3 Items Available
        </Badge>
      </motion.div>

      {/* Wallet balances */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <WalletBar />
      </motion.div>

      {/* Item Grid */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        data-ocid="marketplace.item_grid"
      >
        {ITEMS.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + idx * 0.1 }}
          >
            <ItemCard
              item={item}
              petBalance={petBalance}
              icpBalance={icpBalance}
              isPending={buyItem.isPending}
              onBuy={handleBuy}
            />
          </motion.div>
        ))}
      </div>

      {/* Transaction Log */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="p-4 rounded-sm bg-card border border-border space-y-3"
        data-ocid="marketplace.tx_log"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-destructive" />
            <span className="font-display font-semibold text-sm text-foreground">
              Live Burn Log
            </span>
          </div>
          <span className="text-xs font-mono text-muted-foreground">
            Real-time splits
          </span>
        </div>

        <div className="space-y-1.5 min-h-[80px]">
          <AnimatePresence mode="popLayout">
            {txLog.length === 0 ? (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs font-mono text-muted-foreground py-4 text-center"
                data-ocid="marketplace.tx_log.empty_state"
              >
                No transactions yet — make a purchase to see live splits
              </motion.p>
            ) : (
              txLog.map((tx, i) => (
                <TxPill
                  key={`${tx.id}-${i}`}
                  item={tx.item}
                  timestamp={tx.timestamp}
                  label={i % 2 === 0 ? "$PET Burn Split" : "ICP→Cycles Split"}
                  percent={i % 2 === 0 ? "2%" : "3%"}
                  color={i % 2 === 0 ? "text-primary" : "text-accent"}
                />
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Tax breakdown legend */}
        <div className="flex flex-wrap gap-3 pt-2 border-t border-border">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-[10px] font-mono text-muted-foreground">
              2% → $PET Buyback Burn
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-accent" />
            <span className="text-[10px] font-mono text-muted-foreground">
              3% → ICP→Cycles Burn
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-muted-foreground" />
            <span className="text-[10px] font-mono text-muted-foreground">
              95% → Treasury
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
