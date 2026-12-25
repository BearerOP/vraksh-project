import { forwardRef } from "react";
import { Check, Loader2, X } from "lucide-react";
import Field from "@/components/form/Field";
import { Input } from "@/components/ui/input";
import {
  type Availability,
  USERNAME_MAX,
  USERNAME_MIN,
  USERNAME_PATTERN,
} from "@/hooks/use-username-availability";
import { treeAddress } from "@/lib/tree";

interface UsernameFieldProps {
  value: string;
  onChange: (value: string) => void;
  availability: Availability;
  /** Also point out what is still missing, once someone tried to go on. */
  showMissing?: boolean;
  autoFocus?: boolean;
}

const problemWith = (
  value: string,
  availability: Availability,
  showMissing: boolean
) => {
  if (value && !USERNAME_PATTERN.test(value)) {
    return "Use letters, numbers and underscores only.";
  }
  if (availability === "taken") return `${value} is taken. Try another name.`;
  if (showMissing && value.length < USERNAME_MIN) {
    return value
      ? `Use at least ${USERNAME_MIN} characters.`
      : "Enter a name for your tree.";
  }
  return undefined;
};

const UsernameField = forwardRef<HTMLInputElement, UsernameFieldProps>(
  ({ value, onChange, availability, showMissing = false, autoFocus }, ref) => {
    const error = problemWith(value, availability, showMissing);
    const hint =
      availability === "available"
        ? `${treeAddress(value)} is free.`
        : availability === "unknown"
          ? "The name could not be checked. You can go on; it is checked again at the end."
          : `${USERNAME_MIN} to ${USERNAME_MAX} letters, numbers or underscores.`;

    return (
      <Field id="tree-name" label="Tree name" hint={hint} error={error}>
        <div className="flex h-12 items-center rounded-lg border border-field bg-background pr-3 focus-within:ring-2 focus-within:ring-ring has-[[aria-invalid=true]]:border-destructive">
          <span className="shrink-0 pl-3 text-muted-foreground max-sm:hidden">
            {treeAddress("")}
          </span>
          <Input
            ref={ref}
            id="tree-name"
            value={value}
            onChange={(event) =>
              onChange(event.target.value.toLowerCase().replace(/\s/g, "_"))
            }
            maxLength={USERNAME_MAX}
            autoFocus={autoFocus}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={!!error}
            aria-describedby="tree-name-note"
            placeholder="yourname"
            className="h-full min-w-0 border-0 bg-transparent px-0 text-base focus-visible:ring-0 focus-visible:ring-offset-0 max-sm:pl-3 md:text-base"
          />
          {availability === "checking" && (
            <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />
          )}
          {availability === "available" && (
            <Check className="size-4 shrink-0 text-primary" />
          )}
          {availability === "taken" && (
            <X className="size-4 shrink-0 text-destructive" />
          )}
        </div>
      </Field>
    );
  }
);
UsernameField.displayName = "UsernameField";

export default UsernameField;
