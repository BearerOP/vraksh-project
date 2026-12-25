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
  autoFocus?: boolean;
}

const problemWith = (value: string, availability: Availability) => {
  if (!value) return undefined;
  if (!USERNAME_PATTERN.test(value)) {
    return "Use letters, numbers and underscores only.";
  }
  if (availability === "taken") return `${value} is taken. Try another name.`;
  return undefined;
};

const UsernameField = ({
  value,
  onChange,
  availability,
  autoFocus,
}: UsernameFieldProps) => {
  const error = problemWith(value, availability);
  const hint =
    availability === "available"
      ? "This name is free."
      : availability === "unknown"
        ? "The name could not be checked. You can go on; it is checked again at the end."
        : `${USERNAME_MIN} to ${USERNAME_MAX} letters, numbers or underscores.`;

  return (
    <Field id="tree-name" label="Tree name" hint={hint} error={error}>
      <div className="flex h-12 items-center rounded-lg border border-input bg-background pr-3 focus-within:ring-2 focus-within:ring-ring">
        <span className="shrink-0 pl-3 text-muted-foreground max-sm:hidden">
          {treeAddress("")}
        </span>
        <Input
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
          className="h-full border-0 bg-transparent px-0 text-base focus-visible:ring-0 focus-visible:ring-offset-0 max-sm:pl-3 md:text-base"
        />
        {availability === "checking" && (
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        )}
        {availability === "available" && (
          <Check className="size-4 text-primary" />
        )}
        {availability === "taken" && <X className="size-4 text-red-700" />}
      </div>
    </Field>
  );
};

export default UsernameField;
