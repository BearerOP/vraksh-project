import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { showError } from "@/lib/notify";

const writeText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    showError("Your browser blocked copying. Select the text and copy it.");
    return false;
  }
};

/** Copies, and says so in a toast. For menus, which close when used. */
export const copyText = async (text: string, message: string) => {
  if (await writeText(text)) toast.success(message, { description: text });
};

/** Copies, and is `copied` for a moment, so the button itself can say so. */
export const useCopy = () => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (text: string) => {
    if (!(await writeText(text))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return { copied, copy };
};
