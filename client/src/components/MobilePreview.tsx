import { AnimatePresence, motion } from "motion/react";
import TreeView from "@/components/tree/TreeView";
import type { Page } from "@/context/LinkContext";
import { cn } from "@/lib/utils";

interface MobilePreviewProps {
  page: Page;
  className?: string;
}

/** A tree inside a phone. The phone stays put; only its screen changes. */
const MobilePreview = ({ page, className }: MobilePreviewProps) => (
  <div
    className={cn(
      "relative mx-auto h-[580px] w-[286px] overflow-hidden rounded-[44px] border-[7px] border-foreground bg-foreground shadow-[0_24px_48px_-20px_hsl(var(--foreground)/0.35)]",
      className
    )}
  >
    <AnimatePresence initial={false}>
      <motion.div
        key={page.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        className="absolute inset-0 overflow-hidden rounded-[37px]"
      >
        <TreeView page={page} variant="phone" />
      </motion.div>
    </AnimatePresence>
  </div>
);

export default MobilePreview;
