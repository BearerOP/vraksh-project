import { toast } from "sonner";

const shown = new Set<string>();

/** Stays long enough to read, and the same one is never shown twice. */
export const showError = (message: string) => {
  shown.add(message);
  toast.error(message, { id: message, duration: 15000 });
};

/** For when a retry worked, so "was not saved" does not outlive the save. */
export const clearErrors = () => {
  shown.forEach((message) => toast.dismiss(message));
  shown.clear();
};

/** A change that can be taken back. */
export const showUndo = (message: string, undo: () => void) =>
  toast.success(message, {
    duration: 8000,
    action: { label: "Undo", onClick: undo },
  });

/**
 * A toast lies outside every dialog, so pressing one would count as leaving
 * the dialog and drop what was typed there.
 */
export const keepOpenForToasts = (event: {
  target: EventTarget | null;
  preventDefault: () => void;
}) => {
  if ((event.target as Element | null)?.closest?.("[data-sonner-toaster]")) {
    event.preventDefault();
  }
};
