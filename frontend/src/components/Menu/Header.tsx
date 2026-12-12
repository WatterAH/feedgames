import { useState } from "react";
import Appareance from "./Theme/Appareance";
import Bubble from "./Bubble";
import Inbox from "./Inbox";
import Options from "./Options";
import Section from "./Section";
import { usePathname } from "next/navigation";
import { useScrolled } from "@/hooks/useScrolled";
import { getSection } from "@/constants/sections";

const Header = () => {
  const pathname = usePathname();
  const scrolled = useScrolled(24);
  const [open, setOpen] = useState(false);
  const section = getSection(pathname);
  const docked = !!section || scrolled || pathname === "/me";

  return (
    <header className="@container fixed z-50 inset-x-3 top-2 flex items-center justify-between pointer-events-none md:hidden">
      <Section title={section} docked={docked} />
      <Bubble inside={!!section} docked={docked} />
      <div className="flex items-center gap-x-2">
        <Inbox />
        <div className="flex items-center justify-center size-11 pointer-events-auto rounded-full border border-(--text)/10 bg-(--foreground)/70 backdrop-blur-xl shadow-xl">
          <Options appearanceCallback={() => setOpen(true)} />
          <Appareance open={open} setOpen={setOpen} />
        </div>
      </div>
    </header>
  );
};

export default Header;
