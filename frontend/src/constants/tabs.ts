export const tabTitles = {
  "/home": "Inicio • Feedgames",
  "/search": "Buscar • Feedgames",
  "/party": "Chats • Feedgames",
  "/alerts": "Notificaciones • Feedgames",
  "/me": "Perfil • Feedgames",
};

export type Tab = keyof typeof tabTitles;

export const isTab = (path: string): path is Tab => path in tabTitles;
