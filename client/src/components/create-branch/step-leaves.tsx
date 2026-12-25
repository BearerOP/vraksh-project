import { cn } from "@/lib/utils";

interface StepLeavesProps {
  steps: readonly string[];
  current: number;
  onGoTo: (step: number) => void;
}

/** Progress as leaves, the shape from the logo. Finished ones go back. */
const StepLeaves = ({ steps, current, onGoTo }: StepLeavesProps) => (
  <ol className="flex gap-1.5 sm:gap-5">
    {steps.map((label, index) => (
      <li key={label}>
        <button
          type="button"
          disabled={index >= current}
          aria-current={index === current ? "step" : undefined}
          onClick={() => onGoTo(index)}
          className={cn(
            "flex h-11 min-w-6 items-center justify-center gap-2 rounded-md text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            index === current
              ? "font-semibold text-foreground"
              : "text-muted-foreground enabled:hover:text-foreground"
          )}
        >
          <span
            className={cn(
              "size-4 shrink-0 rounded-leaf transition-colors duration-300",
              index < current && "bg-leaf",
              index === current && "bg-primary",
              index > current && "bg-primary/15"
            )}
          />
          <span className={cn(index !== current && "max-sm:sr-only")}>
            {label}
          </span>
        </button>
      </li>
    ))}
  </ol>
);

export default StepLeaves;
