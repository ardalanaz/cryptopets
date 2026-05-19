import { useInternetIdentity } from "@caffeineai/core-infrastructure";

export type AuthStatus =
  | "initializing"
  | "idle"
  | "logging-in"
  | "success"
  | "error";

export interface UseAuthReturn {
  isAuthenticated: boolean;
  isLoading: boolean;
  identity: ReturnType<typeof useInternetIdentity>["identity"];
  login: () => void;
  logout: () => void;
  loginStatus: string;
}

export function useAuth(): UseAuthReturn {
  const { identity, login, clear, loginStatus } = useInternetIdentity();

  const isAuthenticated = !!identity;
  const isLoading =
    loginStatus === "logging-in" || loginStatus === "initializing";

  return {
    isAuthenticated,
    isLoading,
    identity,
    login,
    logout: clear,
    loginStatus,
  };
}
