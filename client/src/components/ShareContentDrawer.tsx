import { ExternalLink, Share } from "lucide-react";
import { Link } from "react-router-dom";
import CopyIcon from "@/components/CopyIcon";
import { Button } from "@/components/ui/button";
import type { Page } from "@/context/LinkContext";
import { useCopy } from "@/lib/copy";
import { treeAddress, treeUrl } from "@/lib/tree";

const destinations = [
  {
    name: "WhatsApp",
    href: (url: string) => `https://wa.me/?text=${encodeURIComponent(url)}`,
  },
  {
    name: "X",
    href: (url: string) =>
      `https://x.com/intent/post?url=${encodeURIComponent(url)}`,
  },
  {
    name: "Facebook",
    href: (url: string) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    name: "LinkedIn",
    href: (url: string) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
];

const ShareDrawerContent = ({ page }: { page: Page }) => {
  const { copied, copy } = useCopy();
  const url = treeUrl(page.title);

  const shareElsewhere = async () => {
    try {
      await navigator.share({ title: page.title, url });
    } catch {
      // The share sheet was closed.
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="rounded-lg bg-accent px-4 py-3 text-sm font-medium text-accent-foreground [overflow-wrap:anywhere]">
          {treeAddress(page.title)}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Button onClick={() => copy(url)}>
            <CopyIcon copied={copied} />
            <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
          </Button>
          <Button variant="outline" asChild>
            <Link to={`/${page.title}`} state={{ fromDashboard: true }}>
              <ExternalLink />
              Open tree
            </Link>
          </Button>
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-sm font-medium">Share to</h3>
        <div className="grid grid-cols-2 gap-2">
          {destinations.map(({ name, href }) => (
            <Button key={name} variant="secondary" asChild>
              <a href={href(url)} target="_blank" rel="noopener noreferrer">
                {name}
              </a>
            </Button>
          ))}
          {"share" in navigator && (
            <Button
              variant="secondary"
              className="col-span-2"
              onClick={shareElsewhere}
            >
              <Share />
              Another app
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareDrawerContent;
