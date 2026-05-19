import { PetAvatar } from "@/components/PetAvatar";
import { StatBar } from "@/components/StatBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import {
  useCreatePet,
  useFeedPet,
  useGetMyPet,
  useGetWallet,
  usePetSleep,
  usePlayWithPet,
} from "@/hooks/useBackend";
import { useGamePolling } from "@/hooks/usePolling";
import type { ActionResult } from "@/types/game";
import { Heart, Loader2, Moon, PlusCircle, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

// Helper to decode ActionResult
function decodeActionResult(result: ActionResult): {
  ok: boolean;
  message: string;
} {
  if (result.__kind__ === "Ok") {
    return { ok: true, message: "Action successful!" };
  }
  return { ok: false, message: result.Err };
}

function formatBalance(n: bigint): string {
  return Number(n).toLocaleString();
}

function toBigIntSafe(n: bigint | number | undefined): number {
  if (n === undefined || n === null) return 0;
  return Number(n);
}

export default function GamePage() {
  const { isAuthenticated } = useAuth();
  const { data: pet, isLoading: petLoading } = useGetMyPet();
  const { data: wallet, isLoading: walletLoading } = useGetWallet();
  const createPetMutation = useCreatePet();
  const feedMutation = useFeedPet();
  const playMutation = usePlayWithPet();
  const sleepMutation = usePetSleep();

  const [petName, setPetName] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Poll pet stats and wallet every 5 seconds
  useGamePolling(isAuthenticated);

  const petBalance = wallet ? toBigIntSafe(wallet.petBalance) : 0;
  const icpBalance = wallet ? Number(wallet.icpBalance) / 1e8 : 0;

  const hunger = pet ? toBigIntSafe(pet.hunger) : 0;
  const happiness = pet ? toBigIntSafe(pet.happiness) : 0;
  const energy = pet ? toBigIntSafe(pet.energy) : 0;
  const level = pet ? toBigIntSafe(pet.level) : 0;

  const isBusy =
    feedMutation.isPending || playMutation.isPending || sleepMutation.isPending;

  async function handleAction(label: string, fn: () => Promise<ActionResult>) {
    try {
      const result = await fn();
      const { ok, message } = decodeActionResult(result);
      if (ok) {
        toast.success(`${label} success!`, {
          description: message,
          duration: 3500,
        });
      } else {
        toast.error(`${label} failed`, {
          description: message,
          duration: 4000,
        });
      }
    } catch (e) {
      toast.error(`${label} error`, {
        description: e instanceof Error ? e.message : "Unknown error",
        duration: 4500,
      });
    }
  }

  async function handleFeed() {
    if (petBalance < 20) return;
    await handleAction("Feed", () => feedMutation.mutateAsync());
  }

  async function handlePlay() {
    if (petBalance < 50) return;
    if (energy < 20) {
      toast.warning("Pet needs more energy to play!", { duration: 3000 });
      return;
    }
    await handleAction("Play", () => playMutation.mutateAsync());
  }

  async function handleSleep() {
    if (energy >= 95) {
      toast.info("Pet is already fully rested!", { duration: 3000 });
      return;
    }
    await handleAction("Sleep", () => sleepMutation.mutateAsync());
  }

  async function handleCreatePet() {
    const name = petName.trim();
    if (!name) {
      toast.error("Enter a name for your pet!", { duration: 3000 });
      nameInputRef.current?.focus();
      return;
    }
    try {
      await createPetMutation.mutateAsync(name);
      toast.success(`${name} has been adopted! Welcome to CryptoPets! 🎉`, {
        duration: 4500,
      });
      setPetName("");
    } catch (e) {
      toast.error("Failed to create pet", {
        description: e instanceof Error ? e.message : "Unknown error",
        duration: 4000,
      });
    }
  }

  const isLoading = petLoading || walletLoading;

  return (
    <div
      className="min-h-[calc(100vh-4rem)] bg-background"
      data-ocid="game.page"
    >
      {/* Wallet bar */}
      <div
        className="border-b border-border bg-card/80 backdrop-blur-sm"
        data-ocid="game.wallet_bar"
      >
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between">
          <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
            Wallet
          </span>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span
                className="font-mono text-xs font-bold"
                style={{ color: "#b44cff", textShadow: "0 0 8px #b44cff66" }}
              >
                {isLoading
                  ? "—"
                  : `${formatBalance(BigInt(Math.round(petBalance)))} $PET`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="font-mono text-xs font-bold"
                style={{ color: "#00ffcc", textShadow: "0 0 8px #00ffcc66" }}
              >
                {isLoading ? "—" : `${icpBalance.toFixed(4)} ICP`}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {isLoading ? (
          <LoadingState />
        ) : !pet ? (
          <CreatePetPanel
            petName={petName}
            setPetName={setPetName}
            nameInputRef={nameInputRef}
            handleCreatePet={handleCreatePet}
            isPending={createPetMutation.isPending}
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key="pet-dashboard"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6"
            >
              {/* Left column: Avatar + Actions */}
              <div
                className="rounded-lg border border-border bg-card p-6 flex flex-col items-center gap-6"
                data-ocid="game.pet_panel"
              >
                <PetAvatar
                  name={pet.name}
                  level={level}
                  happiness={happiness}
                  hunger={hunger}
                  energy={energy}
                />

                {/* Action buttons */}
                <div
                  className="w-full grid grid-cols-3 gap-3"
                  data-ocid="game.actions"
                >
                  {/* Feed */}
                  <ActionButton
                    data-ocid="game.feed_button"
                    label="Feed"
                    cost="20 $PET"
                    icon={<Zap className="w-4 h-4" />}
                    colorClass="from-green-700 to-green-900"
                    glowColor="#00ff66"
                    borderColor="#00ff6644"
                    disabled={petBalance < 20 || hunger < 5 || isBusy}
                    disabledReason={
                      petBalance < 20
                        ? "Insufficient $PET"
                        : hunger < 5
                          ? "Not hungry"
                          : undefined
                    }
                    loading={feedMutation.isPending}
                    onClick={handleFeed}
                  />
                  {/* Play */}
                  <ActionButton
                    data-ocid="game.play_button"
                    label="Play"
                    cost="50 $PET"
                    icon={<Heart className="w-4 h-4" />}
                    colorClass="from-purple-700 to-purple-900"
                    glowColor="#b44cff"
                    borderColor="#b44cff44"
                    disabled={
                      petBalance < 50 ||
                      energy < 20 ||
                      happiness >= 95 ||
                      isBusy
                    }
                    disabledReason={
                      petBalance < 50
                        ? "Need 50 $PET"
                        : energy < 20
                          ? "Too tired"
                          : happiness >= 95
                            ? "Already happy"
                            : undefined
                    }
                    loading={playMutation.isPending}
                    onClick={handlePlay}
                  />
                  {/* Sleep */}
                  <ActionButton
                    data-ocid="game.sleep_button"
                    label="Sleep"
                    cost="Free"
                    icon={<Moon className="w-4 h-4" />}
                    colorClass="from-blue-700 to-blue-900"
                    glowColor="#4488ff"
                    borderColor="#4488ff44"
                    disabled={energy >= 95 || isBusy}
                    disabledReason={energy >= 95 ? "Fully rested" : undefined}
                    loading={sleepMutation.isPending}
                    onClick={handleSleep}
                  />
                </div>
              </div>

              {/* Right column: Stat bars */}
              <div
                className="rounded-lg border border-border bg-card p-6 flex flex-col gap-5"
                data-ocid="game.stats_panel"
              >
                <div className="flex items-center justify-between mb-1">
                  <h2
                    className="font-display font-bold text-sm uppercase tracking-widest"
                    style={{
                      color: "#00ffff",
                      textShadow: "0 0 10px #00ffff66",
                    }}
                  >
                    Pet Status
                  </h2>
                  <span className="font-mono text-xs text-muted-foreground">
                    LVL {level} · Updates live
                  </span>
                </div>

                <StatBar label="Hunger" value={hunger} color="hunger" />
                <StatBar
                  label="Happiness"
                  value={happiness}
                  color="happiness"
                />
                <StatBar label="Energy" value={energy} color="energy" />

                {/* Stat numeric summary */}
                <div
                  className="mt-2 rounded-sm border border-border bg-background/60 p-3 grid grid-cols-3 gap-2"
                  data-ocid="game.stat_summary"
                >
                  <StatCell label="Hunger" value={hunger} color="#ff4466" />
                  <StatCell label="Happy" value={happiness} color="#ffcc00" />
                  <StatCell label="Energy" value={energy} color="#00ffff" />
                </div>

                {/* Tips */}
                <PetTips
                  hunger={hunger}
                  happiness={happiness}
                  energy={energy}
                  balance={petBalance}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sub-components                                                        */
/* ------------------------------------------------------------------ */

function StatCell({
  label,
  value,
  color,
}: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span
        className="font-mono text-lg font-bold tabular-nums"
        style={{ color }}
      >
        {Math.round(value)}
      </span>
      <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}

interface ActionButtonProps {
  label: string;
  cost: string;
  icon: React.ReactNode;
  colorClass: string;
  glowColor: string;
  borderColor: string;
  disabled: boolean;
  disabledReason?: string;
  loading: boolean;
  onClick: () => void;
  "data-ocid"?: string;
}

function ActionButton({
  label,
  cost,
  icon,
  colorClass,
  glowColor,
  borderColor,
  disabled,
  disabledReason,
  loading,
  onClick,
  "data-ocid": dataOcid,
}: ActionButtonProps) {
  return (
    <motion.div
      whileHover={!disabled ? { scale: 1.04 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      className="relative group"
    >
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        data-ocid={dataOcid}
        title={disabledReason}
        className={`w-full flex flex-col items-center gap-1.5 py-3 px-2 rounded-sm border font-mono text-xs font-bold uppercase tracking-wider transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-br ${colorClass}`}
        style={{
          border: `1px solid ${borderColor}`,
          background: disabled
            ? "rgba(255,255,255,0.03)"
            : `linear-gradient(135deg, ${glowColor}22, ${glowColor}08)`,
          color: disabled ? "#666" : glowColor,
          boxShadow: disabled ? "none" : `0 0 12px ${glowColor}33`,
          textShadow: disabled ? "none" : `0 0 8px ${glowColor}88`,
        }}
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
        <span>{label}</span>
        <span
          style={{
            color: disabled ? "#555" : `${glowColor}bb`,
            fontSize: "0.65rem",
          }}
        >
          {cost}
        </span>
        {disabledReason && (
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] text-muted-foreground whitespace-nowrap font-mono bg-card border border-border px-1.5 py-0.5 rounded-sm opacity-0 group-hover:opacity-100 pointer-events-none">
            {disabledReason}
          </span>
        )}
      </button>
    </motion.div>
  );
}

function PetTips({
  hunger,
  happiness,
  energy,
  balance,
}: {
  hunger: number;
  happiness: number;
  energy: number;
  balance: number;
}) {
  const tips: string[] = [];
  if (hunger > 70) tips.push("⚠ Your pet is very hungry — Feed it!");
  if (happiness < 30) tips.push("😢 Pet morale is low — Play with it!");
  if (energy < 20) tips.push("😴 Pet is exhausted — Let it sleep!");
  if (balance < 20) tips.push("💸 Low $PET balance — visit the Marketplace!");
  if (tips.length === 0) {
    tips.push("✨ Your pet is doing great! Keep it up.");
  }
  return (
    <div
      className="rounded-sm border border-border bg-muted/20 p-3"
      data-ocid="game.tips_panel"
    >
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5">
        Tips
      </p>
      {tips.map((tip) => (
        <p
          key={tip}
          className="font-mono text-xs text-foreground/70 leading-relaxed"
        >
          {tip}
        </p>
      ))}
    </div>
  );
}

function CreatePetPanel({
  petName,
  setPetName,
  nameInputRef,
  handleCreatePet,
  isPending,
}: {
  petName: string;
  setPetName: (v: string) => void;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
  handleCreatePet: () => void;
  isPending: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center min-h-[60vh] gap-8"
      data-ocid="game.create_pet_panel"
    >
      {/* Decorative animated pixel pet placeholder */}
      <motion.div
        animate={{ y: [0, -10, 0], rotate: [0, 2, -2, 0] }}
        transition={{
          duration: 4,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        style={{ fontSize: "80px", filter: "drop-shadow(0 0 18px #00ffff88)" }}
        aria-hidden
      >
        🐲
      </motion.div>

      <div className="flex flex-col items-center gap-2 text-center">
        <h1
          className="font-display font-bold text-3xl uppercase tracking-widest"
          style={{ color: "#00ffff", textShadow: "0 0 20px #00ffff66" }}
        >
          Adopt Your CryptoPet
        </h1>
        <p className="font-mono text-sm text-muted-foreground max-w-sm">
          Name your companion and begin your on-chain adventure. Stats evolve.
          Economy deflates. Your pet is forever.
        </p>
      </div>

      <div
        className="w-full max-w-sm flex flex-col gap-3 rounded-lg border border-border bg-card p-6"
        data-ocid="game.create_pet_form"
      >
        <label
          htmlFor="pet-name-input"
          className="font-mono text-xs uppercase tracking-widest"
          style={{ color: "#00ffff" }}
        >
          Pet Name
        </label>
        <Input
          id="pet-name-input"
          ref={nameInputRef}
          value={petName}
          onChange={(e) => setPetName(e.target.value)}
          placeholder="e.g. Nova, Glitch, Byte…"
          maxLength={24}
          className="font-mono bg-background/60 border-border focus-visible:ring-primary"
          data-ocid="game.pet_name_input"
          onKeyDown={(e) => e.key === "Enter" && handleCreatePet()}
        />
        <Button
          type="button"
          onClick={handleCreatePet}
          disabled={isPending || !petName.trim()}
          className="w-full font-mono font-bold uppercase tracking-widest gap-2"
          data-ocid="game.create_pet_button"
          style={{
            background: petName.trim()
              ? "linear-gradient(135deg, #00cc88, #00aa66)"
              : undefined,
            boxShadow: petName.trim() ? "0 0 16px #00ff8866" : undefined,
          }}
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Adopting…
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" /> Adopt Pet
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
}

function LoadingState() {
  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6"
      data-ocid="game.loading_state"
    >
      <div className="rounded-lg border border-border bg-card p-6 flex flex-col items-center gap-6">
        <Skeleton className="w-[120px] h-[120px] rounded-full" />
        <Skeleton className="w-40 h-6 rounded" />
        <div className="w-full grid grid-cols-3 gap-3">
          <Skeleton className="h-20 rounded" />
          <Skeleton className="h-20 rounded" />
          <Skeleton className="h-20 rounded" />
        </div>
      </div>
      <div className="rounded-lg border border-border bg-card p-6 flex flex-col gap-5">
        <Skeleton className="w-24 h-5 rounded" />
        <Skeleton className="w-full h-4 rounded" />
        <Skeleton className="w-full h-4 rounded" />
        <Skeleton className="w-full h-4 rounded" />
      </div>
    </div>
  );
}
