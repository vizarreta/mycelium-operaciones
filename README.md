# Mycelium Operaciones

Prototipo del equipo **CsViza** para el reto «Comienza con tu segundo cerebro». Ayuda al equipo de operaciones de una distribuidora a contrastar lo prometido al cliente con el inventario y las entregas previstas.

## Ejecución local

Desde la raíz del repositorio, con Node.js 24 y Bun instalados, ejecuta:

```sh
bun install --frozen-lockfile
bun run dev --host 127.0.0.1 --port 5173
```

Abre [la demo local](http://127.0.0.1:5173). Si Vite anuncia otro puerto, usa la dirección que muestre en la terminal.

Copia `.env.example` a `.env` solo si vas a usar el asesor de IA (Vercel AI Gateway); el resto de la demo funciona sin claves.

## Publicar en Vercel

1. Sube los cambios al repositorio de GitHub. En Vercel, abre **Add New → Project** e importa `mycelium-operaciones`.
2. Usa la raíz del repositorio y el preset **TanStack Start**. Deja el directorio de salida en su valor automático. `vercel.json` configura la instalación con Bun, el comando de build y el preset de Nitro para Vercel. El proyecto usa Node.js 24.
3. Pulsa **Deploy**. Abre la URL HTTPS y prueba una recarga directa de `/pedidos/P-101`. Vercel sirve los archivos de la PWA y la función que renderiza las rutas y atiende al asesor.

### Activar el asesor de IA

**Pregunta a Bolete** consulta los datos ficticios del pedido y funciona sin credenciales. **Analizar con IA**, en `/asistente`, envía la descripción y el contexto disponible a un modelo a través de Vercel AI Gateway. La respuesta es una recomendación que revisa una persona.

Para activar el asesor, crea una clave en **Vercel → AI Gateway → API Keys**. Guárdala en **Project → Settings → Environment Variables** como `AI_GATEWAY_API_KEY` para los entornos donde lo usarás. Si ya desplegaste, ejecuta **Redeploy**. La clave es exclusiva del servidor. Con la variable vacía, el botón explica cómo continuar con Bolete.

El modelo predeterminado es `openai/gpt-4.1-mini`. Puedes definir `AI_GATEWAY_MODEL` con el ID de otro modelo habilitado en tu cuenta que admita salidas estructuradas. Consulta [los modelos y créditos disponibles en Vercel](https://vercel.com/docs/ai-gateway/pricing).

## ¿Qué funciona sin claves y qué usa la IA

Todo el recorrido de la demo (onboarding, P-101, P-102, Memoria, Fuentes, Relevo, exportación de contexto y PWA offline) funciona al 100 % en local con `localStorage` y no necesita `AI_GATEWAY_API_KEY` ni ninguna credencial.

Solo "Analizar con IA" (`/asistente`) envía el contexto a Vercel AI Gateway y requiere `AI_GATEWAY_API_KEY` configurada en el servidor (Vercel). Con la variable vacía, el asesor explica cómo continuar con Pregunta a Bolete, que sigue siendo local.

Copia `.env.example` a `.env` solo si vas a usar el asesor de IA; `.env` no se sube al repositorio.

## Instalar la PWA

Abre la URL HTTPS de la demo. En Chrome o Edge, elige **Instalar aplicación** en el menú del navegador. En Safari de iPhone, pulsa **Compartir → Añadir a pantalla de inicio**.

El service worker se activa en la compilación de producción. Después de la primera visita con conexión, si vuelves a abrir o recargar la app sin red, verás una página con el botón **Reintentar**. Al reconectar, volverás a la dirección que intentabas abrir. El avance se guarda en `localStorage` del navegador y del dominio utilizados. Para probarlo en tu equipo:

```sh
bun run build
bun run preview --host 127.0.0.1 --port 4173
```

Abre [la vista previa](http://127.0.0.1:4173). En DevTools, revisa **Application → Manifest** y comprueba que el worker figure como activo en **Service Workers**. Activa **Offline**, recarga y prueba **Reintentar** después de restablecer la red.

## Recorrido de tres minutos

1. Completa el perfil (nombre, selector visual de rol sin autenticación real y objetivo **Priorizar entregas**). Carga las muestras de WhatsApp y Drive. En el mapa, abre **W-101**, **D-101** y **D-102** para contrastar promesa, inventario y horario, y comprueba que las áreas restringidas quedan como **Solicitud pendiente**.
2. Abre **Hotel Casa Verde** (`P-101`). El pedido compromete 40 sacos a las 11:00; hay 24 libres y la entrega está prevista a las 14:00. Edita el saludo o elige una sugerencia manteniendo las condiciones propuestas y aprueba el borrador (**no se envía ningún mensaje real**). El compromiso continúa en 40 y la reserva en 0.
3. Simula la aceptación de Paula (`W-102`). En **Relevo** aparece la confirmación pendiente de Diego. Vuelve al pedido y confirma el nuevo acuerdo. Comprueba los 24 sacos reservados, los 16 cancelados, el acuerdo original y la entrega todavía pendiente.
4. En **Café Altura** (`P-102`), pregunta a Bolete o prueba en el formulario: con 40 faltan 5 (bloqueado); con 30 reserva 30 y deja 5 libres; al editar a 25 recalcula capacidad 35 y deja 10 libres.
5. Abre **Memoria**, guarda el **Relevo** y exporta el contexto JSON (sin datos restringidos y filtrado según fuentes cargadas). En **Fuentes**, retira una muestra para verificar que pasa a **no disponible** sin filtrar su contenido ni datos de `D-103`. Para ensayar la rama de rechazo, reinicia la demo y selecciona **Mantiene el pedido original**: Diego recibirá una tarea interna.

Las muestras, los mensajes y las reservas pertenecen al escenario ficticio del **28/11/2026 · 09:00 (America/Lima)**. Las pestañas del mismo navegador y origen comparten el estado mediante `localStorage`. **Reiniciar demo** restaura el escenario y limpia los formularios abiertos en esas pestañas.

## Verificaciones

```sh
bun run typecheck
bun run test
bun run lint
bun run build
```

> En Windows con checkout en CRLF, Prettier dentro de `bun run lint` puede reportar `Delete ␍`; para revisar reglas de ESLint sin formato de salto de línea ejecuta `bun x eslint . --rule "prettier/prettier: off"`.
