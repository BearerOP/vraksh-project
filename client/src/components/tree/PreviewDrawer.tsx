import type { ReactNode } from "react";
import MobilePreview from "@/components/MobilePreview";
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
  children,
}: {
  page: Page;
  /** The button that opens it. */
  children: ReactNode;
}) => (
  <Drawer>
    <DrawerTrigger asChild>{children}</DrawerTrigger>
    <DrawerContent className="max-h-[92dvh]">
      <DrawerTitle className="sr-only">Preview of {page.title}</DrawerTitle>
      <DrawerDescription className="sr-only">
        How this tree looks on a phone
      </DrawerDescription>
      <div className="overflow-y-auto overscroll-contain px-4 pb-8 pt-5">
        <MobilePreview page={page} />
      </div>
    </DrawerContent>
  </Drawer>
);

export default PreviewDrawer;
