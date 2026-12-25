import { forwardRef } from "react";
import UsernameField from "@/components/form/UsernameField";
import type { Availability } from "@/hooks/use-username-availability";
import type { StepProps } from "./types";

const UsernameStep = forwardRef<
  HTMLInputElement,
  StepProps & { availability: Availability; showMissing: boolean }
>(({ draft, update, availability, showMissing }, ref) => (
  <UsernameField
    ref={ref}
    value={draft.name}
    onChange={(name) => update({ name })}
    availability={availability}
    showMissing={showMissing}
    autoFocus
  />
));
UsernameStep.displayName = "UsernameStep";

export default UsernameStep;
