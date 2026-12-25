import { Eye } from "lucide-react";
import MobilePreview from "@/components/MobilePreview";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import type { Page } from "@/context/LinkContext";

/** The live preview on screens too narrow to show it beside the form. */
const PreviewDrawer = ({
  page,
  className,
}: {
  page: Page;
  className?: string;
}) => (
  <Drawer>
    <DrawerTrigger asChild>
      <Button variant="outline" size="sm" className={className}>
        <Eye />
        Preview
      </Button>
    </DrawerTrigger>
    <DrawerContent className="max-h-[92dvh]">
      <DrawerTitle className="sr-only">Preview of {page.title}</DrawerTitle>
      <DrawerDescription className="sr-only">
        How this tree looks on a phone
      </DrawerDescription>
      <div className="overflow-y-auto px-4 pb-8 pt-5">
        <MobilePreview page={page} />
      </div>
    </DrawerContent>
  </Drawer>
);

export default PreviewDrawer;
