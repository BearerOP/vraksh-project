import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}

/** A labelled control. An error takes the hint's place, so nothing jumps. */
const Field = ({ id, label, hint, error, children }: FieldProps) => (
  <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    {children}
    {(error || hint) && (
      <p
        id={`${id}-note`}
        role={error ? "alert" : undefined}
        className={cn(
          "text-pretty text-sm [overflow-wrap:anywhere]",
          error ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {error || hint}
      </p>
    )}
  </div>
);

export default Field;
