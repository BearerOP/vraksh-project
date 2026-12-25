import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { Share2 } from "lucide-react";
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

  if (!page) return <Navigate to="/new-branch" replace />;
  if (!activePage) return null;

  const tab = dashboardTabs.find(({ id }) => id === activeTab);
  const Content = activeTab === "links" ? LinksTabContent : ThemeTabContent;

  return (
    <div className="flex min-h-dvh bg-canvas">
      <DashboardSidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="min-w-0 flex-1 pb-20 md:pb-0">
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

      <PreviewDrawer
        page={activePage}
        className="fixed bottom-20 right-4 z-20 rounded-full shadow-md md:bottom-6 lg:hidden"
      />

      <nav
        aria-label="Tree"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t bg-canvas pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {dashboardTabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={activeTab === id ? "page" : undefined}
            onClick={() => setActiveTab(id)}
            className={cn(
              "flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium",
              activeTab === id ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Icon className="size-5" />
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground"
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
