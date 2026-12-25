import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { Eye, Share2 } from "lucide-react";
import DashboardHeader from "@/components/Dashboard/Header";
import LinksTabContent from "@/components/Dashboard/LinksTabContent";
import DashboardSidebar, {
  type DashboardTab,
  dashboardTabs,
} from "@/components/Dashboard/Sidebar";
import ThemeTabContent from "@/components/Dashboard/ThemeTabContent";
import MobilePreview from "@/components/MobilePreview";
import ShareDrawerContent from "@/components/ShareContentDrawer";
import PreviewDrawer from "@/components/tree/PreviewDrawer";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { readLastTreeId, useLinks } from "@/context/LinkContext";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

const bottomNavItem =
  "flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

const Dashboard = () => {
  const { pages, activePage, setActivePage, isUpdating } = useLinks();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<DashboardTab>("links");
  const [shareOpen, setShareOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  // The address decides which tree is open, so switching trees works with the
  // back button and a dashboard link opens the right one.
  const requestedId = searchParams.get("page");
  const page =
    pages.find(({ id }) => id === requestedId) ??
    pages.find(({ id }) => id === readLastTreeId()) ??
    pages[0];

  useEffect(() => {
    if (!page) return;
    setActivePage(page);
    if (page.id !== requestedId) {
      setSearchParams({ page: page.id }, { replace: true });
    }
  }, [page, requestedId, setActivePage, setSearchParams]);

  // A tab starts at its top, wherever the other one was scrolled to.
  const changeTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0 });
  };

  if (!page) return <Navigate to="/new-branch" replace />;
  if (!activePage) return null;

  const tab = dashboardTabs.find(({ id }) => id === activeTab);
  const Content = activeTab === "links" ? LinksTabContent : ThemeTabContent;

  return (
    <div className="flex min-h-dvh bg-canvas pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <DashboardSidebar activeTab={activeTab} onTabChange={changeTab} />

      <div className="min-w-0 flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
        <DashboardHeader
          page={activePage}
          title={tab.label}
          isSaving={isUpdating}
          onShare={() => setShareOpen(true)}
        />
        <div className="mx-auto flex max-w-6xl justify-center gap-10 px-4 py-6 md:px-8 md:py-8">
          {/* The key drops half-finished edits when the tree changes, so they
              cannot be saved to the wrong one. */}
          <main key={activePage.id} className="min-w-0 max-w-2xl flex-1">
            <Content page={activePage} />
          </main>
          <aside aria-label="Preview" className="hidden shrink-0 lg:block">
            <div className="sticky top-24">
              <MobilePreview page={activePage} />
            </div>
          </aside>
        </div>
      </div>

      <nav
        aria-label="Tree"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t bg-canvas pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {dashboardTabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={activeTab === id ? "page" : undefined}
            onClick={() => changeTab(id)}
            className={cn(
              bottomNavItem,
              activeTab === id && "text-primary"
            )}
          >
            <Icon className="size-5" strokeWidth={activeTab === id ? 2.5 : 2} />
            {label}
          </button>
        ))}
        <PreviewDrawer page={activePage}>
          <button type="button" className={bottomNavItem}>
            <Eye className="size-5" />
            Preview
          </button>
        </PreviewDrawer>
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className={bottomNavItem}
        >
          <Share2 className="size-5" />
          Share
        </button>
      </nav>

      {isDesktop ? (
        <Sheet open={shareOpen} onOpenChange={setShareOpen}>
          <SheetContent>
            <SheetHeader className="mb-6">
              <SheetTitle>Share your tree</SheetTitle>
              <SheetDescription>
                Put this address in your bio, or send it to someone.
              </SheetDescription>
            </SheetHeader>
            <ShareDrawerContent page={activePage} />
          </SheetContent>
        </Sheet>
      ) : (
        <Drawer open={shareOpen} onOpenChange={setShareOpen}>
          <DrawerContent>
            <DrawerHeader className="text-left">
              <DrawerTitle>Share your tree</DrawerTitle>
              <DrawerDescription>
                Put this address in your bio, or send it to someone.
              </DrawerDescription>
            </DrawerHeader>
            <div className="px-4 pb-8">
              <ShareDrawerContent page={activePage} />
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  );
};

export default Dashboard;
