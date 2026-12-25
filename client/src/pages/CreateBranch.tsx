import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import CreateBranchForm from "@/components/create-branch/create-branch-form";
import UserMenu from "@/components/Dashboard/UserMenu";
import { Button } from "@/components/ui/button";
import { useLinks } from "@/context/LinkContext";
import { useAuth } from "@/hooks/use-auth";

const CreateBranch = () => {
  const { user } = useAuth();
  const { pages } = useLinks();

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-canvas pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 lg:px-8">
        <span className="flex items-center gap-2 font-semibold">
          <img src="/icon.svg" alt="" className="size-6" />
          Vraksh
        </span>
        {pages.length > 0 ? (
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard">
              <ArrowLeft />
              Your trees
            </Link>
          </Button>
        ) : (
          <UserMenu>
            <Button variant="ghost" size="sm">
              Account
            </Button>
          </UserMenu>
        )}
      </header>
      <CreateBranchForm userId={user._id} />
    </div>
  );
};

export default CreateBranch;
