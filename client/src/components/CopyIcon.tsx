import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

const layer =
  "col-start-1 row-start-1 size-full transition-[opacity,transform,filter] duration-200 ease-out";
const away = "scale-[0.25] opacity-0 blur-[4px]";

/** Copy, turning into a tick once the text is copied. */
const CopyIcon = ({
  copied,
  className,
}: {
  copied: boolean;
  className?: string;
}) => (
  <span aria-hidden className={cn("grid size-4 shrink-0", className)}>
    <Copy className={cn(layer, copied && away)} />
    <Check className={cn(layer, !copied && away)} />
  </span>
);

export default CopyIcon;
