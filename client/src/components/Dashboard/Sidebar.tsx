import { BarChart3, LayoutGrid, Link2, Palette } from "lucide-react";
import UserMenu from "@/components/Dashboard/UserMenu";
import TreeSwitcher from "@/components/tree/TreeSwitcher";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export type DashboardTab = "links" | "theme";

export const dashboardTabs = [
  { id: "links", label: "Links", icon: Link2 },
  { id: "theme", label: "Theme", icon: Palette },
] as const;

const comingSoon = [
  { label: "Bento", icon: LayoutGrid },
  { label: "Analytics", icon: BarChart3 },
];

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
}

const row =
  "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium";

const DashboardSidebar = ({
  activeTab,
  onTabChange,
}: DashboardSidebarProps) => {
  const { user } = useAuth();

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r px-3 py-4 md:flex">
      <TreeSwitcher className="w-full" />

      <nav aria-label="Tree" className="mt-6 space-y-1">
        {dashboardTabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={activeTab === id ? "page" : undefined}
            onClick={() => onTabChange(id)}
            className={cn(
              row,
              "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              activeTab === id
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
        {comingSoon.map(({ label, icon: Icon }) => (
          <span key={label} className={cn(row, "text-muted-foreground")}>
            <Icon className="size-4" />
            {label}
            <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-normal">
              Soon
            </span>
          </span>
        ))}
      </nav>

      <UserMenu>
        <button
          type="button"
          className="mt-auto flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar className="size-8">
            <AvatarImage src={user?.imageUrl} />
            <AvatarFallback>
              {user?.username?.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">
              {user?.username}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {user?.email}
            </span>
          </span>
        </button>
      </UserMenu>
    </aside>
  );
};

export default DashboardSidebar;
