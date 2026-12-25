import { toast } from "sonner";

/** An error stays until it is closed, and the same one is never shown twice. */
export const showError = (message: string) =>
  toast.error(message, { id: message, duration: Infinity });

/** A change that can be taken back. */
export const showUndo = (message: string, undo: () => void) =>
  toast.success(message, {
    duration: 8000,
    action: { label: "Undo", onClick: undo },
  });
