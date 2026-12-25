import type { TreeDraft } from "@/lib/onboarding-draft";

export interface StepProps {
  draft: TreeDraft;
  update: (changes: Partial<TreeDraft>) => void;
}
