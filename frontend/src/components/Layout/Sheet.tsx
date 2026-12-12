import React, { PropsWithChildren } from "react";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "../ui/drawer";
import { useMediaQuery } from "@/hooks/useMediaQuery";

interface Props extends PropsWithChildren {
  open: boolean;
  setOpen: (open: boolean) => void;
  title: string;
}

const Sheet: React.FC<Props> = ({ open, setOpen, title, children }) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (!isDesktop) {
    return (
      <Drawer open={open} onOpenChange={setOpen} repositionInputs={false}>
        <DrawerContent className="bg-(--foreground) border-(--border) h-[92dvh] data-[vaul-drawer-direction=bottom]:max-h-none">
          <DrawerTitle className="sr-only">{title}</DrawerTitle>
          {children}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="flex flex-col sm:max-w-xl max-h-[90dvh] p-0 gap-0 overflow-hidden"
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  );
};

export default Sheet;
