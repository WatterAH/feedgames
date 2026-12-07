# Estilo del backend

Guía sacada del código que ya existe en `backend/src`, no de un estándar externo. Sirve para que el código nuevo se lea como el resto. Si algo no aparece aquí, copia al archivo vecino más parecido.

## La idea general

Cada petición se lee de arriba a abajo, como una lista de pasos: sacar datos, convertirlos, consultar, cortar si falló, transformar, responder. Hay poca abstracción y mucha repetición consciente: todos los controladores tienen la misma forma, así que si entiendes uno, los entiendes todos.

## Capas

| Carpeta | Qué hace | Qué no hace |
| --- | --- | --- |
| `routers/` | Conecta ruta, validador y controlador | Lógica |
| `validator/` | Revisa la sesión o el body y corta antes del controlador | Guardar datos |
| `controllers/` | Lee `req`, coordina servicios y responde | Hablar con Supabase |
| `service/` | Habla con Supabase o con APIs externas | Conocer `req` y `res` |
| `libs/` | Funciones de apoyo y transformaciones `process*` | Manejar rutas |
| `interfaces/` | Tipos compartidos, un archivo por entidad | Código ejecutable |

## Clases y exports

Controladores, servicios y validadores son clases. Casi siempre se exporta la instancia, no la clase:

```ts
class SocialService {
  ...
}

export default new SocialService();
```

- Solo se exporta la clase cuando cada uso necesita su propia instancia (`ValService`, `GamerBot`).
- Las constantes de la clase van arriba como `private readonly`: `table`, `query`, `apiKey`.
- Las funciones sueltas de `libs/` son flechas con export nombrado: `export const processPost = (...) => {`.

## El controlador

Esta es la forma base. Todos los métodos de los controladores llevan su propio `try/catch`.

```ts
async getPostById(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const userId: string = res.locals.userId;

    const postId = translator.toUUID(id);

    const query = await postService.find(postId);
    if (query.error) return sendError(res, query.error.message, 400);
    if (!query.data) return sendError(res, "Not found", 404);

    const post = processPost(query.data, userId);

    return sendSuccess(res, post);
  } catch (error: any) {
    return sendError(res, error.message, 500);
  }
}
```

1. **Extraer.** Un `const` por dato, con `as string`. Para el body se usa destructuring: `const { email } = req.body;`.
2. **Convertir.** IDs cortos a UUID con `translator`, números con `parseInt(rawpage, 10)`.
3. **Consultar.** El resultado se guarda entero (`query`, `post`, `user`), sin destructurar `data` y `error`.
4. **Cortar.** Los dos guards van pegados a la consulta, sin línea en blanco: primero `.error`, luego `!.data`.
5. **Transformar.** Con una función `process*` de `libs/server.ts`. Nunca se responde la fila cruda de la base.
6. **Responder.** Siempre con `sendSuccess` o `sendError`, siempre con `return`.

Cuando el servicio devuelve un booleano, la llamada va dentro del `if`:

```ts
if (await postService.delete(postId)) {
  return sendSuccess(res, true);
}

return sendError(res, "No se pudo eliminar el post", 400);
```

## Sesión y permisos

- El ID de quien hace la petición sale siempre de `res.locals.userId`, nunca del body, la query o la URL. Ya es un UUID, y vale `""` si es un visitante.
- Las rutas privadas llevan `authValidator.required`, antes de `multer` y de los demás validadores. Si todo el router es privado, va una vez con `router.use`.
- Antes de editar o borrar se revisa al dueño, justo después de los guards de la consulta:

```ts
const isOwner = query.data.user_id === userId;
if (!isOwner) return sendError(res, "Este post no es tuyo", 403);
```

- Al guardar se destructuran los campos permitidos. Nunca se pasa `req.body` entero al servicio.
- El contenido de un post se arma con `buildContent`. De una partida el cliente solo manda el `matchId`; las estadísticas salen de Riot con la cuenta de la sesión. De un clip solo manda el enlace; el servidor nunca hace `fetch` a ese enlace, sino a una dirección que arma con el ID. De una canción manda el ID del video y los segundos; el título sale de YouTube. De una encuesta manda las opciones y los días; el servidor calcula cuándo termina.
- Quién votó qué nunca sale del servidor, y los resultados solo se mandan a quien ya votó o cuando la encuesta terminó. De eso se encarga `processPoll`.
- Las notificaciones push salen con `pushService.send`, sin `await`: nunca lanza errores y no debe frenar la respuesta. El dispositivo lo manda el cliente, así que `pushValidator` solo acepta direcciones de servicios de push conocidos.
- Cada tipo de token tiene su propio campo: `id` para la sesión, `userId` para recuperar la contraseña y `linkId` para vincular Riot. Así uno no sirve en lugar de otro.
- Una ruta privada nueva se agrega a `tests/auth.test.ts`. Se corren con `npm test`.

## El servicio

- Métodos con verbos cortos, porque la clase ya da el contexto: `list`, `find`, `create`, `update`, `delete`, `search`, `replies`. Es `postService.find(id)`, no `postService.getPostById(id)`.
- Las lecturas y las creaciones devuelven `{ data, error }`. Las acciones sin resultado devuelven un booleano.
- El tipo de retorno se escribe completo cuando hay datos:

```ts
async find(
  id: string,
): Promise<{ data: PostInterface | null; error: PostgrestError | null }> {
  const { data, error } = await supabase
    .from("posts")
    .select(this.query)
    .eq("id", id)
    .single();

  return { data, error };
}
```

- Cadenas de Supabase: un método por línea, y línea en blanco antes del `return`.
- Los servicios de APIs externas no lanzan errores: atrapan y devuelven `null` o `[]`.
- La paginación recibe `limit, page`, en ese orden, y la página empieza en 0.

## Flujo

- **Salidas tempranas.** Se descarta lo que no sirve y el camino feliz queda sin anidar. Hoy no hay un solo `else` en el backend.
- **Guard corto en una línea, sin llaves:** `if (!res.ok) return null;`. Si no cabe, lleva llaves.
- **`async/await` siempre**, nunca `.then()`. En paralelo, `Promise.all`.
- **`switch`** para elegir entre tipos conocidos, agrupando los casos que comparten lógica.
- **`map`, `filter`, `find` y `some`** antes que un `for`.

## Variables

- `const` por defecto. `let` solo si el valor se reasigna, normalmente al parsear el body: `content = JSON.parse(content);`.
- Se prefiere un paso intermedio con nombre a una expresión larga:

```ts
const user_id = translator.toUUID(userId);
const data = { user_id, text, parentId };
const post = await postService.create(data);
```

- Se destructura para separar lo que se transforma de lo que pasa igual: `const { id, followers, password, ...rest } = user;`.

| Qué | Forma | Ejemplos |
| --- | --- | --- |
| Variables y métodos | camelCase, en inglés | `matchesIds`, `isLiked` |
| Columnas de la base | snake_case, tal como están | `user_id`, `created_at` |
| Dato sin convertir | prefijo `raw` | `rawpage`, `rawlimit` |
| Dato convertido | prefijo `parsed` o su nombre final | `parsedUserId`, `postId` |
| Dato recortado | prefijo `partial` | `partialStats` |
| Fila lista para el cliente | función `process*` | `processParty` |
| Resultado final | `result` o la entidad | `result`, `posts` |

Archivos en camelCase con el rol al final: `postController.ts`, `postService.ts`, `postRouter.ts`.

## Tipos

- `interface` para objetos y `type` para uniones. No hay `enum`: se usan uniones de strings (`"liked" | "saved"`).
- `Partial<T>` para crear y actualizar.
- `any` se acepta en los bordes: `catch (error: any)`, joins de Supabase y respuestas externas.
- `!` para variables de entorno obligatorias: `process.env.RIOT_API_KEY!`.

## Formato

- Prettier con su configuración por defecto: 2 espacios, comillas dobles, punto y coma, 80 columnas.
- Los párrafos se separan con una línea en blanco: entre extraer y convertir, entre convertir y consultar.
- Objetos de una línea si caben; si no, una propiedad por línea.

## Comentarios y mensajes

- Prácticamente no hay comentarios: 2 en 2,700 líneas, y los dos aclaran una unidad (`// 5 MB`). Si algo necesita explicación, primero se le pone un mejor nombre.
- El código va en inglés. Lo que lee el usuario va en español y con tono cercano: `"Tu post está vacío!"`.
- Los errores técnicos van en inglés: `"Not found"`, `"Invalid type"`.

## Está en el código, pero no es estilo

No lo repitas en código nuevo:

- `var` en `libs/token.ts`.
- `return error ? false : true`. La versión más reciente es `return !error`.
- `console.log(error)` olvidado dentro de un `catch`.
- La lista de formatos de imagen duplicada en los dos validadores.
- `valorant.controller.ts` y `valorant.router.ts`, que no siguen el nombre de los demás archivos.
- Responder datos sin pasar por `process*`, como en `botsController`.
- `sendError` sin `return` en los `catch` de `botsController`.
