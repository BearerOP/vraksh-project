import { SocialIcon } from "@/utils/types";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { updateBranch } from "@/lib/apis";
import { showError } from "@/lib/notify";

export interface Link {
  id: string;
  title: string;
  url: string;
  active: boolean;
  index?: number;
  style?: string; // Optional, for future use
  iconUrl?: string; // Optional, for future use
  imageUrl?: string;
  description?: string; // Optional, for future use
  publisher?: string; // Optional, for future use
}

export type TemplateType =
  | "default"
  | "minimal"
  | "gradient"
  | "dark"
  | "rounded"
  | "glass"
  | "neon"
  | "futuristic"
  | "pastel"
  | "cyberpunk"
  | "vintage"
  | "aesthetic"
  | "wood"
  | "ocean"
  | "retro"
  | "holographic"
  | "monochrome"
  | "lava"
  | "matrix"
  | "winter"
  | "golden"
  | "metallic"
  | "comic"
  | "gothic"
  | "sunset"
  | "forest"
  | "vaporwave"
  | "royal";

export interface Page {
  id: string;
  title: string;
  links: Link[];
  imageUrl: string;
  description?: string; // Optional, for future use
  socialIcons?: SocialIcon[]; // Optional, for future use
  titleColor: string;
  descriptionColor: string;
  linkTextColor: string;
  linkBorderSize: string;
  linkBackgroundColor: string;
  titleFont: string;
  descriptionFont: string;
  buttonTextFont: string;
  avatarRounded: string;
  templateId?: string; // Optional, for future use
  backgroundImageUrl?: string; // Optional, for future use
}

type PageUpdates = Partial<Omit<Page, "id">>;
type LinkUpdates = Partial<Omit<Link, "id">>;

interface LinkContextType {
  pages: Page[];
  activePage: Page | null;
  setActivePage: (page: Page | null) => void;
  setPages: React.Dispatch<React.SetStateAction<Page[]>>;
  /** Change a tree on screen and save it shortly after. */
  updatePage: (pageId: string, updates: PageUpdates) => void;
  /** Change a tree on screen only, for changes that are already saved. */
  patchPage: (pageId: string, updates: PageUpdates) => void;
  /** Adds a link at the end, or in front of the link with id `beforeId`. */
  addLink: (pageId: string, link: Link, beforeId?: string) => void;
  updateLink: (pageId: string, linkId: string, updates: LinkUpdates) => void;
  deleteLink: (pageId: string, linkId: string) => void;
  reorderLinks: (pageId: string, startIndex: number, endIndex: number) => void;
  isUpdating: boolean;
}

const LinkContext = createContext<LinkContextType | undefined>(undefined);

const SAVE_DELAY = 500;
const LAST_TREE_KEY = "vraksh:last-tree";

export const readLastTreeId = () => localStorage.getItem(LAST_TREE_KEY);

export const LinkProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [pages, setPages] = useState<Page[]>([]);
  const [activePageId, setActivePageId] = useState<string | null>(null);
  const [savesInFlight, setSavesInFlight] = useState(0);

  // Unsaved changes wait here per tree, so an edit made just before switching
  // trees is still saved to the tree it was made on.
  const unsaved = useRef(
    new Map<string, { updates: PageUpdates; timer: number }>()
  );

  const activePage = useMemo(
    () => pages.find((page) => page.id === activePageId) ?? null,
    [pages, activePageId]
  );

  const setActivePage = useCallback((page: Page | null) => {
    setActivePageId(page?.id ?? null);
    if (page) localStorage.setItem(LAST_TREE_KEY, page.id);
  }, []);

  const patchPage = useCallback((pageId: string, updates: PageUpdates) => {
    setPages((current) =>
      current.map((page) =>
        page.id === pageId ? { ...page, ...updates } : page
      )
    );
  }, []);

  const updatePage = useCallback(
    (pageId: string, updates: PageUpdates) => {
      patchPage(pageId, updates);

      const waiting = unsaved.current.get(pageId);
      if (waiting) clearTimeout(waiting.timer);
      else setSavesInFlight((count) => count + 1);

      const merged = { ...waiting?.updates, ...updates };
      const timer = window.setTimeout(async () => {
        unsaved.current.delete(pageId);
        try {
          await updateBranch(pageId, merged);
        } catch (error) {
          console.error("Saving the tree failed:", error);
          showError(
            "Your last change was not saved. Check your connection and make it again."
          );
        } finally {
          setSavesInFlight((count) => count - 1);
        }
      }, SAVE_DELAY);
      unsaved.current.set(pageId, { updates: merged, timer });
    },
    [patchPage]
  );

  const changeLinks = useCallback(
    (pageId: string, change: (links: Link[]) => Link[]) => {
      setPages((current) =>
        current.map((page) =>
          page.id === pageId ? { ...page, links: change(page.links) } : page
        )
      );
    },
    []
  );

  const addLink = useCallback(
    (pageId: string, link: Link, beforeId?: string) =>
      changeLinks(pageId, (links) => {
        const next = links.findIndex(({ id }) => id === beforeId);
        const index = next < 0 ? links.length : next;
        return [...links.slice(0, index), link, ...links.slice(index)];
      }),
    [changeLinks]
  );

  const updateLink = useCallback(
    (pageId: string, linkId: string, updates: LinkUpdates) =>
      changeLinks(pageId, (links) =>
        links.map((link) =>
          link.id === linkId ? { ...link, ...updates } : link
        )
      ),
    [changeLinks]
  );

  const deleteLink = useCallback(
    (pageId: string, linkId: string) =>
      changeLinks(pageId, (links) => links.filter((link) => link.id !== linkId)),
    [changeLinks]
  );

  const reorderLinks = useCallback(
    (pageId: string, startIndex: number, endIndex: number) =>
      changeLinks(pageId, (links) => {
        const next = [...links];
        const [moved] = next.splice(startIndex, 1);
        next.splice(endIndex, 0, moved);
        return next;
      }),
    [changeLinks]
  );

  const value = {
    pages,
    activePage,
    setActivePage,
    setPages,
    updatePage,
    patchPage,
    addLink,
    updateLink,
    deleteLink,
    reorderLinks,
    isUpdating: savesInFlight > 0,
  };

  return <LinkContext.Provider value={value}>{children}</LinkContext.Provider>;
};

export const useLinks = (): LinkContextType => {
  const context = useContext(LinkContext);
  if (context === undefined) {
    throw new Error("useLinks must be used within a LinkProvider");
  }
  return context;
};
