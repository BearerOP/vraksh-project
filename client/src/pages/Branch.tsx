import { useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import TreePage from "@/components/tree/TreePage";
import { Button } from "@/components/ui/button";
import { getBranch } from "@/lib/apis";
import { toPage } from "@/lib/tree";
import type { Branch } from "@/utils/types";

const statusOf = (error: unknown) =>
  (error as { response?: { status?: number } })?.response?.status;

const BranchPage = () => {
  const { username } = useParams<{ username: string }>();
  const { state } = useLocation();
  const {
    data: page,
    error,
    refetch,
  } = useQuery({
    queryKey: ["tree", username],
    queryFn: async () => {
      const { data } = await getBranch(username);
      return toPage((data as { data: Branch }).data);
    },
    retry: (count, failure) => statusOf(failure) !== 404 && count < 2,
  });

  if (page) {
    return (
      <TreePage
        page={page}
        backTo={
          state?.fromDashboard ? `/dashboard?page=${page.id}` : undefined
        }
      />
    );
  }

  if (!error) {
    return (
      <div
        role="status"
        aria-label="Loading"
        className="grid min-h-dvh place-items-center bg-canvas"
      >
        <img src="/icon.svg" alt="" className="size-10 animate-pulse" />
      </div>
    );
  }

  const missing = statusOf(error) === 404;
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas p-6 text-center">
      <div className="max-w-sm">
        <h1 className="text-balance text-2xl font-semibold [overflow-wrap:anywhere]">
          {missing
            ? `There is no tree called ${username}`
            : "This tree did not load"}
        </h1>
        <p className="mb-6 mt-2 text-muted-foreground">
          {missing
            ? "Check the address, or take the name for yourself."
            : "Check your connection and try again."}
        </p>
        {missing ? (
          <Button asChild>
            <a href={import.meta.env.VITE_VRAKSH_URL}>Start a tree</a>
          </Button>
        ) : (
          <Button onClick={() => refetch()}>Try again</Button>
        )}
      </div>
    </main>
  );
};

export default BranchPage;
