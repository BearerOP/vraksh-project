import TemplateSelector from "@/components/TemplateSelector";
import type { StepProps } from "./types";

const TemplateStep = ({ draft, update }: StepProps) => (
  <TemplateSelector
    value={draft.templateId}
    onChange={(templateId) => update({ templateId })}
  />
);

export default TemplateStep;
