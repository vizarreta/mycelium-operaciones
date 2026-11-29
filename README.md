# Mycelium Operaciones

Prototipo del equipo **CsViza** para el reto «Comienza con tu segundo cerebro». Ayuda al equipo de operaciones de una distribuidora a contrastar lo prometido al cliente con el inventario y las entregas previstas.

## Prueba el caso en tres minutos

1. Pulsa **Explorar ejemplo** para cargar las muestras ficticias de WhatsApp y Drive. También puedes completar el perfil, elegir **Priorizar entregas** y cargar cada muestra desde el mapa inicial.
2. En **Inicio**, abre **Revisar discrepancia P-101**. Hotel Casa Verde espera 40 sacos antes de las 11:00. Abre **W-101** para leer la promesa, **D-101** para comprobar que hay 24 sacos disponibles y **D-102** para ver la entrega prevista a las 14:00.
3. Pulsa **Preparar propuesta**, revisa el saludo y aprueba el borrador. La reserva sigue en cero. En **Simular respuesta del cliente**, elige la aceptación de Paula y abre **W-102** para consultar la respuesta simulada.
4. Pulsa **Confirmar nuevo acuerdo**. Quedan 24 sacos reservados y 16 cancelados. La entrega sigue pendiente. Abre **Ver cómo quedó en Relevo** y guarda el resumen para el siguiente turno. En **Memoria** puedes reconstruir la decisión y consultar sus fuentes.

### Otros flujos

- **Cambio de cantidad en Café Altura (P-102).** Prueba con 40 bolsas: faltan 5. Confirma 30 y quedarán 5 libres. Reduce el pedido a 25 y quedarán 10 libres. El cálculo tiene en cuenta la reserva previa del mismo pedido.
- **Respuesta alternativa de Paula.** Reinicia la demo, vuelve a aprobar la propuesta de P-101 y selecciona **Mantiene el pedido original**. Se crea una tarea interna para Diego.
- **Fuentes y relevo.** Retira Drive en **Fuentes** para observar qué información sigue disponible. En **Relevo** puedes ver las novedades desde el último resumen guardado, copiar el resumen actual y exportar el contexto filtrado en JSON.

## Arquitectura

| Parte | Responsabilidad |
| --- | --- |
| [Interfaz y rutas](src/routes) | React, TanStack Start y Tailwind CSS presentan los pedidos, la evidencia y el relevo. Nitro sirve la aplicación en Vercel. |
| [Datos de muestra](src/lib/demo/data.ts) y [reglas operativas](src/lib/demo/logic.ts) | Definen los pedidos y sus fuentes, calculan la disponibilidad por producto y registran decisiones y reservas. |
| [Estado de la demo](src/lib/demo/store.tsx) | Guarda el avance en `localStorage` con la clave `mycelium-ops-demo-v1` y sincroniza las pestañas del mismo navegador y origen. **Reiniciar demo** restablece el escenario y los formularios. |
| [Asesor de IA](src/lib/ai-advisor.functions.ts) | Una función de servidor valida la consulta y la recomendación con Zod y llama a Vercel AI Gateway. La persona responsable confirma los cambios en el pedido. |
| [Service worker](public/sw.js) | Prepara la página de recuperación que aparece al intentar navegar sin conexión. |

El reloj del escenario comienza el **28/11/2026 a las 09:00, hora de Lima**, y avanza cinco minutos por evento registrado. Los perfiles, las conversaciones de WhatsApp, las hojas de Drive y las respuestas de clientes son simulados.

## Ejecución local

Desde la raíz del repositorio, con Node.js 24 y Bun instalados, ejecuta:

```sh
bun install --frozen-lockfile
bun run dev --host 127.0.0.1 --port 5173
```

Abre [la demo local](http://127.0.0.1:5173). Si Vite anuncia otro puerto, usa la dirección que muestre en la terminal.

## Publicar en Vercel

1. Sube los cambios al repositorio de GitHub. En Vercel, abre **Add New → Project** e importa `mycelium-operaciones`.
2. Usa la raíz del repositorio y el preset **TanStack Start**. Deja el directorio de salida en su valor automático. `vercel.json` configura la instalación con Bun, el comando de build y el preset de Nitro para Vercel. El proyecto usa Node.js 24.
3. Pulsa **Deploy**. Abre la URL HTTPS y prueba una recarga directa de `/pedidos/P-101`. Vercel sirve los archivos de la PWA y la función que renderiza las rutas y atiende al asesor.

## Consultas con Bolete y asesor de IA

**Pregunta a Bolete** responde con reglas locales y las fuentes cargadas. Puedes completar el recorrido de P-101 y P-102, consultar Memoria y guardar un relevo sin credenciales.

**Analizar con IA** (`/asistente`) permite revisar los pedidos, fuentes y existencias que acompañarán a la consulta en **Ver contexto del análisis**. Al solicitar una recomendación, el servidor envía la descripción y ese contexto a Vercel AI Gateway. Si falta Drive, el análisis recibe el inventario, las reservas y los horarios previstos de entrega como datos desconocidos.

Para activar el asesor:

1. En local, copia `.env.example` a `.env` y configura `AI_GATEWAY_API_KEY`. Conserva la clave en el servidor.
2. En Vercel, configura la variable para el entorno correspondiente y vuelve a desplegar. La función también admite `VERCEL_OIDC_TOKEN` si el entorno lo proporciona. Sin credenciales, el asesor ofrece continuar con **Pregunta a Bolete**.
3. El modelo predeterminado es `openai/gpt-4.1-mini`. Para cambiarlo, define `AI_GATEWAY_MODEL` con un modelo habilitado en tu cuenta que admita salidas estructuradas.

## Instalar la PWA

Abre la URL HTTPS de la demo. En Chrome o Edge, elige **Instalar aplicación** en el menú del navegador. En Safari de iPhone, pulsa **Compartir → Añadir a pantalla de inicio**.

El service worker se activa en la compilación de producción. Después de la primera visita con conexión, si vuelves a abrir o recargar la app sin red, verás una página con el botón **Reintentar**. Al reconectar, volverás a la dirección que intentabas abrir. El avance se guarda en `localStorage` del navegador y del dominio utilizados. Para probarlo en tu equipo:

```sh
bun run build
bun run preview --host 127.0.0.1 --port 4173
```

Abre [la vista previa](http://127.0.0.1:4173). En DevTools, revisa **Application → Manifest** y comprueba que el worker figure como activo en **Service Workers**. Activa **Offline**, recarga y prueba **Reintentar** después de restablecer la red.

## Verificaciones

```sh
bun run typecheck
bun run test
bun run lint
bun run build
```

> En Windows con checkout en CRLF, Prettier dentro de `bun run lint` puede reportar `Delete ␍`; para revisar reglas de ESLint sin formato de salto de línea ejecuta `bun x eslint . --rule "prettier/prettier: off"`.
