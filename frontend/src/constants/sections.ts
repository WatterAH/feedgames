const sections = [
  { path: "/p/", title: "Post" },
  { path: "/u/", title: "Perfil" },
  { path: "/party/", title: "Chat" },
  { path: "/liked", title: "Me gusta" },
  { path: "/saved", title: "Guardado" },
];

export const getSection = (pathname: string) =>
  sections.find(({ path }) => pathname.startsWith(path))?.title;
