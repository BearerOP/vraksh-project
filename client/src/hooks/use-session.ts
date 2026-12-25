import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLinks } from "@/context/LinkContext";
import { getBranches, getMe, refreshToken } from "@/lib/apis";
import { goToLogin, storeToken, takeTokenFromUrl } from "@/lib/session-token";
import { toPage } from "@/lib/tree";
import type { Branch, User } from "@/utils/types";

const REFRESH_EVERY = 15 * 60 * 1000;

const renewToken = async () => {
  try {
    const { data } = await refreshToken();
    const token = (data as { data?: { access_token?: string } }).data
      ?.access_token;
    if (token) storeToken(token);
  } catch {
    // The next request that gets a 401 retries this and signs the user out.
  }
};

/** Loads the signed-in user and all their trees, once per visit. */
export const useSession = () => {
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const { setUser, setIsAuthenticated } = useAuth();
  const { setPages } = useLinks();

  const load = useCallback(async () => {
    setStatus("loading");
    takeTokenFromUrl();
    try {
      const [me, trees] = await Promise.all([getMe(), getBranches()]);
      setUser((me.data as { user: User }).user);
      setIsAuthenticated(true);
      setPages((trees.data as { branches: Branch[] }).branches.map(toPage));
      setStatus("ready");
    } catch (error) {
      const code = (error as { response?: { status?: number } }).response
        ?.status;
      if (code === 401) goToLogin();
      else setStatus("error");
    }
  }, [setIsAuthenticated, setPages, setUser]);

  useEffect(() => {
    load().then(renewToken);
    const timer = setInterval(renewToken, REFRESH_EVERY);
    return () => clearInterval(timer);
  }, [load]);

  return { status, retry: load };
};
