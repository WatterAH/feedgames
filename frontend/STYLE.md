# Estilo del frontend

Guía sacada del código que ya existe en `frontend/src`, no de un estándar externo. Sirve para que el código nuevo se lea como el resto. Si algo no aparece aquí, copia al archivo vecino más parecido.

No cuentan como referencia los componentes generados por shadcn: `ui/button`, `ui/dialog`, `ui/dropdown-menu` y `ui/Tooltip`.

## La idea general

Componentes chicos con un solo trabajo, ordenados en carpetas por funcionalidad. La mitad de los archivos no llega a 45 líneas. Arriba va la lógica, abajo el JSX, y el JSX se lee casi como un índice:

```tsx
<div className="flex flex-col w-full gap-y-2">
  <Header data={data} />
  <Content post={data} />
  <Actions data={data} />
</div>
```

## Carpetas

| Carpeta | Contenido |
| --- | --- |
| `app/` | Rutas. `page.tsx` pone metadata y datos; la pantalla vive en otro componente |
| `components/<Feature>/` | Componentes por funcionalidad: `Post`, `Party`, `Profile` |
| `components/Layout/` | Pantallas y piezas compartidas: `Card`, `Title`, `Empty`, `Error`, `Loaders` |
| `components/ui/` | Piezas base: `Input`, `Label`, `Loader`, `MyButton` |
| `hooks/` | Carga de datos y lógica con estado |
| `context/` | Providers globales, cada uno con su hook |
| `store/` | Slices de Redux y sus thunks |
| `routes/` | Clientes de la API, uno por recurso |
| `lib/` | Funciones puras y utilidades |
| `constants/` | Diccionarios y datos fijos |
| `interfaces/` | Tipos por entidad y sus valores por defecto |

El nombre no repite la carpeta: es `Post/Header.tsx`, no `Post/PostHeader.tsx`. Componentes en PascalCase, lo demás en camelCase.

## El componente

```tsx
import React from "react";
import Follow from "@/components/Profile/Follow";
import { User } from "@/interfaces/User";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/AuthContext";

interface Props {
  data: User;
}

const Result: React.FC<Props> = ({ data }) => {
  const router = useRouter();
  const { user } = useUser();
  const { id, username } = data;

  const handleClick = () => {
    router.push(`/u/${id}`);
  };

  return (
    <div onClick={handleClick}>
      <p>{username}</p>
      {user.id !== id && <Follow data={data} />}
    </div>
  );
};

export default Result;
```

- Las props se llaman `Props`, a secas, y van justo antes del componente.
- Flecha tipada con `React.FC<Props>` y `export default` en la última línea.
- `export default function` queda para los archivos de `app/` (`page`, `layout`, `providers`). Fuera de ahí solo lo usa `InboxPage`.
- Un componente por archivo. Las excepciones son familias chicas, como `Loaders.tsx`, o un auxiliar que solo se usa ahí.
- Si los datos ya tienen la forma de las props, se pasan con spread: `<Like {...data} />`.

### Orden interno

1. Datos de props y contextos: `const { user } = useUser();`
2. Estado: `useState`, uno por dato.
3. Valores derivados con nombre: `const sameUser = user.id === userId;`
4. `useEffect`.
5. Handlers.
6. `return`.

Los contextos van siempre antes que el estado. Lo demás cambia un poco de un archivo a otro. El dispatch siempre va tipado: `const dispatch: AppDispatch = useDispatch();`.

### Imports

Primero React y Next, luego los componentes (imports default) y al final lo que va entre llaves. Se usa `@/` para casi todo y rutas relativas para los vecinos de la misma funcionalidad.

## Handlers

- Flechas con prefijo `handle`: `handleClick`, `handleSubmit`, `handleRemove`.
- Si hace una sola cosa, cabe en una línea: `const handleRemove = () => dispatch(removePost(postId));`.
- También hay `function` internas para acciones con nombre propio (`profile`, `unlink`, `reset`) y para textos calculados (`getName`, `isUnread`).
- Primero se frena el evento y se descarta lo inválido; después viene la acción:

```tsx
const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.preventDefault();
  e.stopPropagation();

  if (user.id === defaultUser.id) {
    return triggerAlert("cantCreate");
  }

  setOpen(true);
};
```

- Un visitante sin sesión es `defaultUser`, no `null`. Por eso la sesión se revisa comparando el ID.
- Las interacciones rápidas son optimistas: primero cambia la pantalla y luego sale la petición.

## Render condicional

- `&&` para mostrar u ocultar, ternario para elegir entre dos.
- Con tres o más casos se saca a una función con returns tempranos (`displayIcon`, `cases`).
- Cargando, error y vacío tienen su componente: `PostsLoader`, `Error`, `Empty`.

## Datos

**Clientes de API.** Una clase por recurso, con verbos cortos, que delega en `request`:

```ts
class PartyRouter {
  private url = `${URL}/parties`;

  find(partyId: string, userId: string, token?: string): Promise<Party> {
    return request.get(`${this.url}/${partyId}?userId=${userId}`, token);
  }
}

const partyRouter = new PartyRouter();

export default partyRouter;
```

Un componente nunca hace `fetch` directo: `request` agrega el token de la sesión. En el navegador lo lee de la cookie; las páginas de servidor lo sacan de `getSession()` y lo pasan como último argumento.

**Hooks.** Estado separado para datos, `loading`, `error`, `hasMore` y `page`. La carga va en un `useCallback` con `try/catch/finally`, y devuelven un objeto:

```ts
return { posts, loading, error, hasMore, getPosts };
```

**Contextos.** Valor por defecto, provider y hook propio en el mismo archivo. El hook es de una línea: `return useContext(UserContext);`.

**Redux.** Para lo que sobrevive entre pantallas. Cada carga tiene tres reducers: `fetchXStart`, `fetchXSuccess` y `fetchXFailure`. Los thunks van al final del archivo.

**Avisos.** `toast.promise` para acciones con espera, con sus tres textos: `loading`, `success` y `error`.

## Comparaciones

En código nuevo usa siempre `===`.

El código existente sigue otra regla, que casi siempre se cumple y no hace falta reescribir:

- Contra un valor escrito a mano, `==`: `page == 0`, `type == "image"`, `posts.length == 0`.
- Entre dos variables, `===`: `user.id === userId`.

## Nombres

| Qué | Forma | Ejemplos |
| --- | --- | --- |
| Booleanos de estado | una palabra | `open`, `loading`, `editing` |
| Booleanos derivados | `is*` o descripción corta | `isOwnMessage`, `sameUser` |
| Icono o componente recibido | PascalCase | `Icon`, `PasswordIcon` |
| Estado anterior | `prev` | `setPage((prev) => prev + 1)` |
| Choque de nombres | alias al destructurar | `user: userSession` |
| Argumento sin usar | guion bajo | `_error`, `_c` |
| Valor inicial de una entidad | `default*` | `defaultUser`, `defaultPost` |
| Campos de la API | tal como llegan | `user_id`, `created_at` |

## Estilos

- Tailwind directo en el JSX. No hay CSS por componente.
- Los colores salen de las variables del tema, para que funcionen todos los temas: `text-(--text)`, `text-(--placeholder)`, `border-(--border)`, `bg-(--foreground)`.
- Los colores fijos se reservan para significados: rojo para eliminar, rosa para me gusta, verde para en línea.
- Primero móvil, y luego `sm:`, `md:` y `lg:`.
- Clases condicionales con `cn()`. Los template strings en `className` son la forma anterior.
- Detalles de la casa: `active:scale-90`, `transition-all duration-500`, `rounded-xl` y `rounded-2xl`.
- Iconos de `lucide-react`.
- Los temas de perfil se agregan con `npm run theme <video> <nombre>`, que deja el video y su imagen en `public/themes`, y una línea en `constants/themes.ts`.

## Formato

- Prettier con su configuración por defecto: 2 espacios, comillas dobles, punto y coma, 80 columnas. Lo que se pasa de 80 casi siempre es un `className` o un texto.
- JSX con una prop por línea cuando no cabe en una.
- Línea en blanco entre bloques: estado, efectos, handlers y `return`.
- `interface` para objetos y `type` para uniones. No hay `enum`.

## Comentarios y textos

- Casi no hay comentarios: 13 en 8,500 líneas. La mayoría son títulos de sección en mayúsculas, como `// GET FEED THUNK`, y no explicaciones.
- El código va en inglés y la interfaz en español, de tú y con personalidad: `"Tu post necesita un poco de vida. ¿Texto o imagen, tal vez?"`.

## Está en el código, pero no es estilo

No lo repitas en código nuevo:

- Imports y estados sin usar, como en `Post/Actions.tsx`.
- Erratas en nombres: `exitHadler`, `matchesLenght`, `Appareance`, `createed_at`.
- Hooks sin prefijo `use`, como `subscribeToAlerts`.
- Componentes definidos dentro de otro componente (`RenderContent`): React los vuelve a montar en cada render.
- El encabezado de los diálogos (cerrar, título, confirmar) copiado en cada uno.
- URLs de Supabase y del servidor escritas a mano dentro de componentes.
