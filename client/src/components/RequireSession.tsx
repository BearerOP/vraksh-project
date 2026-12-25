import { Outlet } from "react-router-dom";
import DashboardSkeleton from "@/components/DashboardSkeleton";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";

/** Wraps the routes that need a signed-in user and their trees. */
const RequireSession = () => {
  const { status, retry } = useSession();

  if (status === "loading") return <DashboardSkeleton />;
  if (status === "error") {
    return (
      <main className="grid min-h-dvh place-items-center bg-canvas p-6 text-center">
        <div className="max-w-sm">
          <h1 className="text-xl font-semibold">Your trees did not load</h1>
          <p className="mb-6 mt-2 text-muted-foreground">
            The Vraksh server did not answer. Your trees are safe; check your
            connection and try again.
          </p>
          <Button onClick={retry}>Try again</Button>
        </div>
      </main>
    );
  }
  return <Outlet />;
};

export default RequireSession;
