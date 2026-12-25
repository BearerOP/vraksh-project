import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { type Page, useLinks } from "@/context/LinkContext";
import { deleteBranch } from "@/lib/apis";
import { linkCount, treeAddress } from "@/lib/tree";

interface DeleteBranchDialogProps {
  page: Page;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DeleteBranchDialog = ({
  page,
  open,
  onOpenChange,
}: DeleteBranchDialogProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [problem, setProblem] = useState<string>();
  const { pages, setPages } = useLinks();
  const navigate = useNavigate();

  const handleDelete = async () => {
    setIsDeleting(true);
    setProblem(undefined);
    try {
      await deleteBranch(page.id);
      const rest = pages.filter(({ id }) => id !== page.id);
      onOpenChange(false);
      toast.success(`${page.title} deleted`);
      navigate(rest.length ? `/dashboard?page=${rest[0].id}` : "/new-branch", {
        replace: true,
      });
      setPages(rest);
    } catch (error) {
      console.error("Deleting the tree failed:", error);
      setProblem(
        `${page.title} was not deleted. Check your connection and try again.`
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        // Open until it is done, so a failure has somewhere to show.
        if (isDeleting) return;
        onOpenChange(next);
        setProblem(undefined);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="[overflow-wrap:anywhere]">Delete {page.title}?</AlertDialogTitle>
          <AlertDialogDescription className="[overflow-wrap:anywhere]">
            {page.links.length > 0 && `Its ${linkCount(page)} will be deleted too. `}
            {treeAddress(page.title)} will stop working. You can’t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {problem && (
          <p role="alert" className="text-sm text-destructive">
            {problem}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting…" : "Delete tree"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteBranchDialog;
