import { useEffect, useState } from "react";
import { checkUsername } from "@/lib/apis";
import { reservedUsernames } from "@/utils/constant";

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
export const USERNAME_PATTERN = /^[a-z0-9_]+$/;

export type Availability =
  | "idle"
  | "checking"
  | "available"
  | "taken"
  | "unknown";

/** Whether a tree name is free. `unknown` means the check itself failed. */
export const useUsernameAvailability = (name: string): Availability => {
  const [result, setResult] = useState<{ name: string; value: Availability }>();

  const checkable =
    name.length >= USERNAME_MIN &&
    name.length <= USERNAME_MAX &&
    USERNAME_PATTERN.test(name);
  const reserved = reservedUsernames.includes(name);

  useEffect(() => {
    if (!checkable || reserved) return;
    // An answer for a name that has since changed is ignored.
    let current = true;
    const timer = setTimeout(async () => {
      let value: Availability = "unknown";
      try {
        const { data } = await checkUsername(name);
        value = (data as { exists: boolean }).exists ? "taken" : "available";
      } catch {
        // Creating the tree checks the name again on the server.
      }
      if (current) setResult({ name, value });
    }, 350);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [name, checkable, reserved]);

  if (!checkable) return "idle";
  if (reserved) return "taken";
  return result?.name === name ? result.value : "checking";
};
