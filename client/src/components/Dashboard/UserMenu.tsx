import type { ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { logout } from "@/lib/apis";
import { showError } from "@/lib/notify";
import { clearToken, goToLogin } from "@/lib/session-token";

/** The account menu; `children` is the button that opens it. */
const UserMenu = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  if (!user) return null;

  const handleLogout = async () => {
    try {
      await logout();
      clearToken();
      goToLogin();
    } catch (error) {
      console.error("Logging out failed:", error);
      showError("You are still logged in. Check your connection and try again.");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <span className="block truncate">{user.username}</span>
          <span className="block truncate text-xs font-normal text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleLogout}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserMenu;
