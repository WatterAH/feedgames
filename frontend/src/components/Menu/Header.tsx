import { useState } from "react";
import Appareance from "./Theme/Appareance";
import Options from "./Options";

const Header = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full fixed top-0 left-0 z-50 h-15 flex items-center justify-center md:hidden bg-(--foreground)/80 backdrop-blur-[10px]">
      <h1 className="font-pacifico text-(--text) text-3xl -translate-y-1">
        Fg
      </h1>
      <div className="hover:cursor-pointer absolute right-2">
        <Options appearanceCallback={() => setOpen(true)} />
        <Appareance open={open} setOpen={setOpen} />
      </div>
    </div>
  );
};

export default Header;
