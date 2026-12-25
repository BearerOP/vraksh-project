import { toast } from "sonner";

export const copyText = async (text: string, message = "Link copied") => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(message, { description: text });
  } catch {
    toast.error("Your browser blocked copying. Select the link and copy it.");
  }
};
