import UsernameField from "@/components/form/UsernameField";
import type { Availability } from "@/hooks/use-username-availability";
import type { StepProps } from "./types";

const UsernameStep = ({
  draft,
  update,
  availability,
}: StepProps & { availability: Availability }) => (
  <UsernameField
    value={draft.name}
    onChange={(name) => update({ name })}
    availability={availability}
    autoFocus
  />
);

export default UsernameStep;
