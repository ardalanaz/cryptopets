import {
  useGetEcosystemStats,
  useGetTransactionLogs,
} from "@/hooks/useBackend";
import { usePolling } from "@/hooks/usePolling";
import type { TransactionLog } from "@/types/game";
import { MarketplaceItem } from "@/types/game";
import { Activity, Flame, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function formatPrincipal(p: { toText?: () => string } | string): string {
  const text =
    typeof p === "string"
      ? p
      : ((p as { toText: () => string }).toText?.() ?? "???");
  return text.length > 12 ? `${text.slice(0, 6)}…${text.slice(-4)}` : text;
}

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  const d = new Date(ms > 1e12 ? ms : Date.now());
  return d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function itemLabel(item: MarketplaceItem): string {
  switch (item) {
    case MarketplaceItem.PremiumKibble:
      return "Premium Kibble";
    case MarketplaceItem.LaserPointer:
      return "Laser Pointer";
    case MarketplaceItem.HealthPotion:
      return "Health Potion";
    default:
      return "Unknown Item";
  }
}

function formatPet(n: bigint, decimals = 2): string {
  return (Number(n) / 1e8).toFixed(decimals);
}

function formatIcp(n: bigint, decimals = 4): string {
  return (Number(n) / 1e8).toFixed(decimals);
}

interface LogEntryProps {
  log: TransactionLog;
  isNew: boolean;
}

function LogEntry({ log, isNew }: LogEntryProps) {
  const [glowing, setGlowing] = useState(isNew);

  useEffect(() => {
    if (isNew) {
      setGlowing(true);
      const t = setTimeout(() => setGlowing(false), 1200);
      return () => clearTimeout(t);
    }
  }, [isNew]);

  return (
    <div
      data-ocid="deflation.log_entry"
      className={[
        "grid grid-cols-[72px_1fr_auto] gap-x-2 items-center px-3 py-2 rounded border transition-all duration-700",
        glowing
          ? "border-[oklch(0.72_0.22_145)] bg-[oklch(0.72_0.22_145/0.08)] shadow-[0_0_8px_oklch(0.72_0.22_145/0.5)]"
          : "border-border bg-muted/20",
      ].join(" ")}
    >
      {/* Time */}
      <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
        {formatTimestamp(log.timestamp)}
      </span>

      {/* Item + buyer */}
      <div className="min-w-0">
        <p className="text-xs font-semibold text-foreground truncate">
          {itemLabel(log.item)}
        </p>
        <p className="text-[10px] font-mono text-muted-foreground truncate">
          {formatPrincipal(log.buyer)}
        </p>
      </div>

      {/* Burn amounts */}
      <div className="text-right space-y-0.5 shrink-0">
        <p className="text-[10px] font-mono font-bold text-[oklch(0.72_0.22_145)]">
          🔥 {formatPet(log.taxSplit.petBurnAmount)} $PET
        </p>
        <p className="text-[10px] font-mono font-bold text-[oklch(0.72_0.22_220)]">
          ⚡ {formatIcp(log.taxSplit.icpBurnAmount)} ICP
        </p>
      </div>
    </div>
  );
}

export function DeflationDashboard() {
  const { data: stats } = useGetEcosystemStats();
  const { data: logs } = useGetTransactionLogs(10n);

  usePolling({
    queryKeys: [["ecosystemStats"], ["transactionLogs", "10"]],
    intervalMs: 5000,
    enabled: true,
  });

  const prevLogIds = useRef<Set<string>>(new Set());
  const [newIds, setNewIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!logs) return;
    const incoming = new Set(logs.map((l) => l.id.toString()));
    const fresh = new Set(
      [...incoming].filter((id) => !prevLogIds.current.has(id)),
    );
    if (fresh.size > 0) {
      setNewIds(fresh);
      prevLogIds.current = incoming;
      const t = setTimeout(() => setNewIds(new Set()), 1400);
      return () => clearTimeout(t);
    }
    prevLogIds.current = incoming;
  }, [logs]);

  const totalPetBurned = stats?.totalPetBurned ?? 0n;
  const totalIcpBurned = stats?.totalIcpBurned ?? 0n;
  const txCount = stats?.transactionCount ?? 0n;

  return (
    <div
      data-ocid="deflation.panel"
      className="rounded-lg border border-[oklch(0.72_0.22_145/0.4)] bg-card shadow-[0_0_18px_oklch(0.72_0.22_145/0.12),inset_0_0_1px_oklch(0.72_0.22_145/0.2)] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[oklch(0.72_0.22_145/0.25)] bg-[oklch(0.16_0.005_260)]">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-[oklch(0.72_0.22_145)]" />
          <span className="text-sm font-bold font-display text-foreground tracking-wide">
            Ecosystem Deflation
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[oklch(0.72_0.22_145)] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[oklch(0.72_0.22_145)]" />
          </span>
          <span className="text-[10px] font-mono text-[oklch(0.72_0.22_145)]">
            LIVE
          </span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 divide-x divide-border">
        <StatCell
          icon={<Flame className="w-3.5 h-3.5" />}
          label="$PET Burned"
          value={formatPet(totalPetBurned)}
          color="oklch(0.72_0.22_145)"
          data-ocid="deflation.pet_burned"
        />
        <StatCell
          icon={<Zap className="w-3.5 h-3.5" />}
          label="ICP→Cycles"
          value={formatIcp(totalIcpBurned)}
          color="oklch(0.72_0.22_220)"
          data-ocid="deflation.icp_burned"
        />
        <StatCell
          icon={<Activity className="w-3.5 h-3.5" />}
          label="Transactions"
          value={txCount.toString()}
          color="oklch(0.68_0.28_300)"
          data-ocid="deflation.tx_count"
        />
      </div>

      {/* Transaction log */}
      <div className="px-3 pt-3 pb-1">
        <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2">
          Transaction Log
        </p>
      </div>
      <div
        data-ocid="deflation.log_list"
        className="flex-1 overflow-y-auto px-3 pb-3 space-y-1.5 max-h-52 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-border"
      >
        {!logs || logs.length === 0 ? (
          <div
            data-ocid="deflation.log_empty_state"
            className="py-4 text-center text-[11px] text-muted-foreground"
          >
            No transactions yet — buy an item to see burns!
          </div>
        ) : (
          logs.map((log, i) => (
            <LogEntry
              key={log.id.toString()}
              log={log}
              isNew={newIds.has(log.id.toString())}
              data-ocid={`deflation.log.item.${i + 1}`}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface StatCellProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  "data-ocid"?: string;
}

function StatCell({
  icon,
  label,
  value,
  color,
  "data-ocid": ocid,
}: StatCellProps) {
  return (
    <div
      data-ocid={ocid}
      className="flex flex-col items-center py-3 px-2 gap-1"
    >
      <span style={{ color }} className="opacity-80">
        {icon}
      </span>
      <span
        className="text-lg font-bold font-mono tabular-nums leading-none"
        style={{ color }}
      >
        {value}
      </span>
      <span className="text-[10px] text-muted-foreground text-center leading-tight">
        {label}
      </span>
    </div>
  );
}
