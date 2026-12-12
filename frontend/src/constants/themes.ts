// PROFILE THEMES

const defaultClasses = {
  usernameClass: "text-(--text)",
  iconClass: "text-(--text)",
  nameClass: "text-(--text)",
  detailsClass: "text-(--text)",
};

const coverClasses = {
  usernameClass: "text-white text-shadow-xl",
  nameClass: "text-white font-bold text-shadow-xl",
  iconClass: "text-white text-shadow-xl",
  detailsClass: "text-white font-bold text-shadow-xl",
};

export const themes = {
  default: { name: "Default", classes: defaultClasses },
  "cherry-leaves": { name: "Cherry Leaves", classes: coverClasses },
  minecraft: { name: "Minecraft", classes: coverClasses },
  link: { name: "Link ToTk", classes: coverClasses },
  zelda: { name: "Zelda ToTK", classes: coverClasses },
  killjoy: { name: "Killjoy", classes: coverClasses },
  jett: { name: "Jett", classes: coverClasses },
  omen: { name: "Omen", classes: coverClasses },
  sage: { name: "Guardian Angel Sage", classes: coverClasses },
  neon: { name: "Neon", classes: coverClasses },
  chamber: { name: "Chamber", classes: coverClasses },
  jinx: { name: "Neon Jinx", classes: coverClasses },
  ahri: { name: "K/DA Ahri", classes: coverClasses },
  "northern-light": { name: "Northern Light", classes: coverClasses },
  "hollow-knight": { name: "Hollow Knight", classes: coverClasses },
  "elden-ring": { name: "Elden Ring", classes: coverClasses },
  "night-city": { name: "Night City", classes: coverClasses },
  "fortnite-storm": { name: "Fortnite Storm", classes: coverClasses },
  "fortnite-heroes": { name: "Fortnite Heroes", classes: coverClasses },
  "skull-trooper": { name: "Skull Trooper", classes: coverClasses },
  "fortnite-llama": { name: "Llama", classes: coverClasses },
  "galaxy-scout": { name: "Galaxy Scout", classes: coverClasses },
};

export type Theme = keyof typeof themes;

export const themeKeys = Object.keys(themes) as Theme[];

export const getThemeClasses = (theme: Theme) => {
  return themes[theme]?.classes ?? defaultClasses;
};

export const getCover = (theme: Theme) => {
  if (theme === "default" || !themes[theme]) return null;

  return { image: `/themes/${theme}.webp`, video: `/themes/${theme}.mp4` };
};

// GLOBAL THEMES

interface ThemeColors {
  background: string;
  foreground: string;
  placeholder: string;
}

interface AppTheme {
  name: string;
  classname: string;
  colors: ThemeColors;
}

export const appareances = [
  {
    name: "White",
    classname: "theme-white",
    colors: {
      background: "#fafafa",
      foreground: "#ffffff",
      placeholder: "999999",
    },
  },
  {
    name: "Mint",
    classname: "theme-menta",
    colors: {
      background: "#d5f1ea",
      foreground: "#effaf7",
      placeholder: "487d73",
    },
  },
  {
    name: "Cherry",
    classname: "theme-cherry",
    colors: {
      background: "#fee0eb",
      foreground: "#fef4f7",
      placeholder: "926074",
    },
  },
  {
    name: "Vanilla",
    classname: "theme-vanilla",
    colors: {
      background: "#f4e8d0",
      foreground: "#fbf6ec",
      placeholder: "846e40",
    },
  },
  {
    name: "Dark",
    classname: "theme-default",
    colors: {
      background: "#101010",
      foreground: "#202020",
      placeholder: "999999",
    },
  },
  {
    name: "Fern",
    classname: "theme-fern",
    colors: {
      background: "#08130c",
      foreground: "#16211a",
      placeholder: "92a497",
    },
  },
  {
    name: "Shade",
    classname: "theme-shade",
    colors: {
      background: "#140d1b",
      foreground: "#211a2a",
      placeholder: "a399b1",
    },
  },
  {
    name: "Abyss",
    classname: "theme-abyss",
    colors: {
      background: "#07121b",
      foreground: "#141f29",
      placeholder: "8fa1b0",
    },
  },
];

export const getThemeColors = (classname: string): ThemeColors => {
  const theme: AppTheme | undefined = appareances.find(
    (theme) => theme.classname === classname,
  );

  return (
    theme?.colors ??
    appareances.find((theme) => theme.classname == "theme-default")?.colors ?? {
      background: "",
      foreground: "",
      placeholder: "b3b3b3",
    }
  );
};
