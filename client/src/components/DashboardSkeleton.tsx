import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

// The server sleeps when nobody uses it, and takes a while to start again.
const SLOW_AFTER = 5000;

const DashboardSkeleton = () => {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex min-h-dvh bg-canvas pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]" aria-busy="true">
      <div className="hidden w-64 shrink-0 border-r px-3 py-4 md:block">
        <Skeleton className="h-12 rounded-xl" />
        <Skeleton className="mt-6 h-10" />
      </div>
      <div className="flex-1">
        <div className="flex h-16 items-center border-b px-3 md:px-8">
          <Skeleton className="h-9 w-40" />
          <p role="status" className="ml-4 text-sm text-muted-foreground">
            {slow ? "The server is waking up. This can take a minute." : ""}
          </p>
        </div>
        <div className="mx-auto flex max-w-6xl justify-center gap-10 px-4 py-6 md:px-8 md:py-8">
          <div className="max-w-2xl flex-1 space-y-6">
            <Skeleton className="h-16" />
            <Skeleton className="h-11 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
          <Skeleton className="hidden h-[580px] w-[286px] rounded-[44px] lg:block" />
        </div>
      </div>
    </div>
  );
};

export default DashboardSkeleton;
