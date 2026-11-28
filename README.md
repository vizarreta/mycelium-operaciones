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

1. Completa el perfil y selecciona **Priorizar entregas**. Carga las muestras de WhatsApp y Drive. En el mapa, abre **W-101**, **D-101** y **D-102** para contrastar promesa, inventario y horario.
2. Abre **Hotel Casa Verde**. El pedido compromete 40 sacos a las 11:00. Hay 24 libres y la entrega está prevista a las 14:00. Elige una redacción y aprueba el borrador. El compromiso continúa en 40 y la reserva en 0.
3. Simula la aceptación de Paula. En **Relevo** aparece la confirmación pendiente de Diego. Vuelve al pedido y confirma el acuerdo. Comprueba los 24 sacos reservados, los 16 cancelados, el acuerdo original y la entrega pendiente.
4. En **Café Altura**, pregunta a Bolete si el pedido puede pasar a 40 bolsas. Faltan 5. Prueba 30 en el formulario y confirma. Quedan 5 bolsas libres.
5. Abre **Memoria**, guarda el **Relevo** y recarga la página. Para ensayar la otra rama, reinicia la demo y selecciona **Mantiene el pedido original**. Diego recibirá una tarea interna.

Las muestras, los mensajes y las reservas pertenecen al escenario ficticio del 28 de noviembre de 2026. El estado se guarda en el navegador. Usa una sola pestaña durante la demostración. **Reiniciar demo** restaura el escenario inicial.

## Verificaciones

```sh
bun run typecheck
bun run test
bun run lint
bun run build
```

**Pregunta a Bolete** usa las reglas locales de la demo. **Analizar con IA** es opcional y requiere acceso al gateway de Lovable configurado en el servidor. Una solicitud al asesor puede consumir créditos y solo devuelve recomendaciones.
