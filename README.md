# Mycelium Operaciones

Prototipo del equipo **CsViza** para el reto «Comienza con tu segundo cerebro». Ayuda al equipo de operaciones de una distribuidora a contrastar lo prometido al cliente con el inventario y las entregas previstas.

## Ejecución local

Desde la raíz del repositorio, con Node.js 24 y Bun instalados, ejecuta:

```sh
bun install --frozen-lockfile
bun run dev --host 127.0.0.1 --port 5173
```

Abre [la demo local](http://127.0.0.1:5173). Si Vite anuncia otro puerto, usa la dirección que muestre en la terminal.

## Recorrido de tres minutos

1. Completa el perfil (nombre, selector visual de rol sin autenticación real y objetivo **Priorizar entregas**). Carga las muestras de WhatsApp y Drive. En el mapa, abre **W-101**, **D-101** y **D-102** para contrastar promesa, inventario y horario, y comprueba que las áreas restringidas quedan como **Solicitud pendiente**.
2. Abre **Hotel Casa Verde** (`P-101`). El pedido compromete 40 sacos a las 11:00; hay 24 libres y la entrega está prevista a las 14:00. Edita el saludo o elige una sugerencia manteniendo las condiciones propuestas y aprueba el borrador (**no se envía ningún mensaje real**). El compromiso continúa en 40 y la reserva en 0.
3. Simula la aceptación de Paula (`W-102`). En **Relevo** aparece la confirmación pendiente de Diego. Vuelve al pedido y confirma el nuevo acuerdo. Comprueba los 24 sacos reservados, los 16 cancelados, el acuerdo original y la entrega todavía pendiente.
4. En **Café Altura** (`P-102`), pregunta a Bolete o prueba en el formulario: con 40 faltan 5 (bloqueado); con 30 reserva 30 y deja 5 libres; al editar a 25 recalcula capacidad 35 y deja 10 libres.
5. Abre **Memoria**, guarda el **Relevo** y exporta el contexto JSON (sin datos restringidos y filtrado según fuentes cargadas). En **Fuentes**, retira una muestra para verificar que pasa a **no disponible** sin filtrar su contenido ni datos de `D-103`. Para ensayar la rama de rechazo, reinicia la demo y selecciona **Mantiene el pedido original**: Diego recibirá una tarea interna.

Las muestras, los mensajes y las reservas pertenecen al escenario ficticio del **28/11/2026 · 09:00 (America/Lima)**. El estado se guarda en `localStorage`. Usa una sola pestaña durante la demostración. **Reiniciar demo** restaura el escenario inicial.

## Verificaciones

```sh
bun run typecheck
bun run test
bun run lint
bun run build
```

> En Windows con checkout en CRLF, Prettier dentro de `bun run lint` puede reportar `Delete ␍`; para revisar reglas de ESLint sin formato de salto de línea ejecuta `bun x eslint . --rule "prettier/prettier: off"`.

**Pregunta a Bolete** usa las reglas locales de la demo. **Analizar con IA** (`/asistente`) es opcional, requiere acceso a `@lovable.dev/ai-gateway` configurado en el servidor (`LOVABLE_API_KEY`), solo devuelve recomendaciones validadas con Zod y nunca muta pedidos ni reservas.
