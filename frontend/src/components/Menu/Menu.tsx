import MenuItems from "./MenuItems";
import Options from "./Options";
import Appareance from "./Theme/Appareance";
import { useState } from "react";

interface Props {
  setCreating: React.Dispatch<React.SetStateAction<boolean>>;
}

const Menu: React.FC<Props> = ({ setCreating }) => {
  const [appearance, setAppearance] = useState(false);

  const handleCreating = () => setCreating(true);

  return (
    <nav className="fixed z-50 inset-x-5 bottom-5 max-w-md mx-auto h-15 px-1.5 flex flex-col justify-center rounded-full border border-(--text)/10 bg-(--foreground)/70 backdrop-blur-xl shadow-xl md:inset-y-0 md:left-0 md:right-auto md:mx-0 md:w-16 lg:w-20 md:h-full md:px-3 md:py-4 md:justify-between md:items-center md:rounded-none md:border-0 md:bg-(--background) md:backdrop-blur-none md:shadow-none duration-500">
      <h1 className="font-pacifico text-3xl text-(--text) text-center hidden duration-500 md:block">
        Fg
      </h1>
      <MenuItems handleOpen={handleCreating} />
      <div className="hidden md:block">
        <Options appearanceCallback={() => setAppearance(true)} />
      </div>
      <Appareance open={appearance} setOpen={setAppearance} />
    </nav>
  );
};

export default Menu;
