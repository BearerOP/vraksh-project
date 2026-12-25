import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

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
        className={
          error ? "text-sm text-red-700" : "text-sm text-muted-foreground"
        }
      >
        {error || hint}
      </p>
    )}
  </div>
);

export default Field;
