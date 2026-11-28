# Mycelium Operaciones: del compromiso a la entrega

Propuesta para el reto no code de Mycelium. Preparada para Carlos Adrian Vizarreta Checya.

## 1. La elección

**Área: Operaciones de una distribuidora de alimentos.**

**Propuesta:** Mycelium conecta lo que se prometió al cliente con los pedidos, el inventario y las entregas previstas. Muestra las discrepancias con sus fuentes, prepara la siguiente acción y conserva las decisiones aprobadas.

La empresa ilustrativa es Andina Alimentos, utilizada en el material del sponsor. Diego es el coordinador de operaciones; Sofía, la responsable de ventas; Laura, la fundadora. Para este prototipo imaginamos que Diego está empezando a utilizar Mycelium. Los pedidos, cantidades, horarios y conversaciones de este kit son nuevos datos ficticios de demostración.

La elección responde a la rúbrica: un incumplimiento se entiende rápidamente, cruza información dispersa y permite mostrar una acción concreta. Es una propuesta de diseño, no una afirmación de que estas funciones ya estén implementadas en Mycelium.

La diferencia que queremos demostrar es el uso de la memoria para detectar una contradicción entre fuentes y conservar cómo se resolvió. Cada resultado incluye evidencia, fecha, responsable y siguiente acción. Las incertidumbres siguen visibles.

## 2. Tres casos de uso

| Caso | Pregunta real | Fuentes | Resultado y acción |
| --- | --- | --- | --- |
| Priorizar incumplimientos | ¿Qué entrega de hoy debo atender primero y por qué? | Acuerdo con el cliente, pedido, stock y programación de entregas | Explica el riesgo, muestra la evidencia y prepara una propuesta para el cliente. El usuario revisa el borrador. |
| Evaluar un cambio | Café Altura quiere aumentar de 20 a 30 bolsas. ¿Tenemos disponibilidad según los registros? | Pedido, stock disponible, reservas y horario programado | Calcula la capacidad disponible y prepara la actualización. Una autorización humana registra la reserva simulada. |
| Entregar el turno con contexto | ¿Qué cambió hoy, qué sigue pendiente y quién debe actuar? | Decisiones aprobadas, pedidos y responsables | Genera un relevo actualizado con lo acordado, lo pendiente y sus fuentes. Permite preparar tareas y exportar el contexto autorizado. |

El primer caso es el recorrido principal. Los otros dos reutilizan los mismos datos y decisiones. Un pedido aprobado debe aparecer actualizado en el relevo.

## 3. Onboarding propuesto

Objetivo de diseño: llegar a una primera decisión útil en menos de cinco minutos. Es una meta para validar, no un resultado medido.

1. **Entrevista breve.** Myko pregunta nombre, rol, principal dificultad y qué necesita resolver hoy. Ofrecer respuestas seleccionables y una opción de texto libre. Resumir lo entendido para que el usuario lo corrija.
2. **Ubicar la información.** Seleccionar las fuentes del trabajo: conversaciones comerciales y archivos de operaciones. En esta demo se cargan muestras; no hay acceso real a WhatsApp ni a Drive.
3. **Confirmar el mapa.** Identificar dónde viven los compromisos, el stock, las entregas y los responsables. Mostrar qué está disponible, qué falta y cuándo se actualizó cada fuente.
4. **Revisar el alcance.** Mostrar los permisos asignados por la empresa. El empleado puede solicitar acceso adicional; no concedérselo a sí mismo. La demo representa esta experiencia, sin implementar seguridad de producción.
5. **Primer valor.** Mostrar una prioridad explicada: el pedido de Hotel Casa Verde tiene una discrepancia de cantidad y horario. Botón principal: “Entender y preparar una solución”.

No hacer obligatorias todas las fuentes para terminar el onboarding. Si falta inventario, permitir continuar indicando que la disponibilidad no puede evaluarse. El resultado debe adaptarse a lo que realmente se cargó.

## 4. Recorrido que presentaremos

**Escenario fijo de demostración: 28 de noviembre de 2026, 09:00, hora de Lima/Bogotá.** El reloj de la demo no avanza con el reloj real.

1. Diego completa la entrevista y carga las dos fuentes de ejemplo.
2. Ve cómo se relacionan Hotel Casa Verde, su pedido, el compromiso, el inventario y Sofía.
3. Pregunta qué entrega debe atender primero.
4. Mycelium explica: “Se prometieron 40 sacos de harina integral antes de las 11:00. El registro de las 08:40 muestra 24 disponibles y la programación de las 08:45 indica entrega a las 14:00. Con estos datos no podemos confirmar la promesa original”.
5. Diego abre los tres extractos de evidencia.
6. Revisa y aprueba un borrador para consultar si al cliente le sirven 24 sacos a las 14:00. La aprobación del borrador no significa aceptación del cliente ni despacho realizado.
7. Un control claramente identificado permite simular la respuesta del cliente: “Acepto 24 sacos a las 14:00; cancela los otros 16”.
8. Diego confirma el nuevo acuerdo. La memoria conserva el compromiso original, el cambio, sus fuentes y la aprobación. La entrega sigue pendiente; lo resuelto es la discrepancia del acuerdo.
9. El resumen de turno refleja el pedido actualizado: 24 sacos, 14:00, aceptación documentada y entrega pendiente.

## 5. Cómo construir en Lovable

Crear un solo proyecto. Pegar los siguientes prompts en orden y revisar cada resultado antes de continuar. El prompt A construye el mínimo exigido: onboarding y un caso completo. El B añade los otros dos casos y el C sirve para revisar el resultado.

La guía oficial de Lovable recomienda definir el recorrido, usar contenido concreto y avanzar por componentes: https://docs.lovable.dev/prompting/prompting-one

### PROMPT A: prototipo principal

Copiar desde “Construye” hasta “Fin del prompt A”.

```text
Construye un prototipo web navegable en español para el reto no code de Mycelium. Nombre: “Mycelium Operaciones”. Frase: “Cada compromiso, con contexto”.

RESULTADO
Una persona nueva en la herramienta configura su contexto, identifica dónde está la información y resuelve una discrepancia entre una promesa comercial y la capacidad registrada de entrega. Construye el onboarding y este caso de uso completo, con navegación, evidencia y cambios de estado. La interfaz debe abrir directamente en la experiencia del producto.

ALCANCE
Usa datos ficticios locales y estado persistente en localStorage. Todas las pantallas deben mostrar una etiqueta discreta y visible “Demo · datos ficticios”. No conectes servicios externos, cuentas reales, modelos de IA, pagos, correo ni WhatsApp. No habilites backend de pago. Las respuestas se calculan o se componen desde el dataset y las preguntas soportadas. Fuera de ese alcance, indica “Esta demo todavía no tiene información para responder esa pregunta”.

Todo control que simule una conexión, aprobación, mensaje o respuesta externa debe identificarlo claramente. El selector de roles solo demuestra la experiencia visual: no representa autenticación ni control de acceso seguro. No almacenar datos personales reales.

DISEÑO
Interfaz profesional, cálida, tranquila y clara. Fondo #FBF9F6, tarjetas #F6F2EB, texto #15140F, acento verde #556746, acento suave #A8B59A. Tipografía Inter o equivalente sans serif. Esta paleta se toma del press kit público de Mycelium. No inventes un logotipo oficial: usa “Mycelium” como texto si no hay un recurso de marca suministrado.

Usa Myko como guía del onboarding y Bolete como asistente de operaciones. Sus nombres y roles vienen del material de Mycelium. Si faltan sus imágenes, emplea un avatar abstracto discreto. Prioriza el contenido sobre la decoración. Estado de riesgo con icono y texto, no solo color. Botones con verbos claros, buen contraste y foco de teclado visible. El diseño debe funcionar en escritorio de 1366 x 768 y móvil de 390 px sin desbordamiento horizontal general.

CONTEXTO
Andina Alimentos es una distribuidora de 28 personas. Diego usa Operaciones; Sofía es responsable de ventas; Laura dirige la empresa. Diego está empezando a usar Mycelium. No inventes estadísticas de ahorro ni resultados de clientes reales.

FECHA Y DATOS CANÓNICOS
Fecha fija: 28/11/2026 a las 09:00, America/Lima. Mostrar “Escenario de demostración”. Las horas siempre corresponden a esa fecha salvo indicación expresa.

P-101: Hotel Casa Verde. 40 sacos de harina integral HI-25. Hora comprometida de entrega: 11:00. Hora programada de entrega según la hoja logística: 14:00. Stock libre sin reservar: 24 sacos. Reserva inicial: 0. Responsable comercial: Sofía. Responsable de operaciones: Diego. Cliente: Paula. Riesgo inicial: faltan 16 sacos respecto de la cantidad prometida y hay diferencia de horario. No afirmar que el cliente aceptó un cambio sin registrar su respuesta.

P-102: Café Altura. 20 bolsas de café CO-1. Hora comprometida: 12:00. Entrega programada: 10:00. Stock libre sin reservar: 35 bolsas. Reserva inicial: 0. Responsable comercial: Sofía. Sin discrepancia inicial según las fuentes disponibles. Su SKU es diferente al del P-101.

P-103: Restaurante Brasa. 18 sacos de harina panadera HP-25. Hora comprometida: 13:00. Entrega programada: 12:00. Stock libre sin reservar: 30 sacos. Reserva inicial: 0. Responsable de operaciones: Diego. Sin discrepancia inicial según las fuentes disponibles. Su SKU es diferente a los anteriores.

No sumar existencias de distintos productos. Usar un solo estado central para pedidos, stock, reservas, fuentes, decisiones y tareas. Al actualizar una decisión, deben cambiar coherentemente el inicio, el detalle y los resúmenes.

FUENTES SIMULADAS
W-101: conversación comercial, 27/11/2026 17:30. Sofía: “Confirmo 40 sacos de harina integral para mañana antes de las 11:00, Hotel Casa Verde”. Etiqueta: WhatsApp comercial · muestra.
D-101: hoja Inventario, 28/11/2026 08:40. Filas HI-25: 24 sacos libres; CO-1: 35 bolsas libres; HP-25: 30 sacos libres. Etiqueta: Drive operaciones · muestra. Responsable: Diego.
D-102: hoja Entregas, 28/11/2026 08:45. P-101: 14:00; P-102: 10:00; P-103: 12:00. Son horas previstas de entrega, no de salida del vehículo. Etiqueta: Drive operaciones · muestra. Responsable: Diego.
D-103: hoja Pedidos, 28/11/2026 08:35. Contiene los pedidos iniciales, cantidades, clientes y horas comprometidas indicadas arriba.
D-104: registro Equipo. Diego: operaciones; Sofía: ventas; Laura: dirección. Mantener nombres consistentes.
No existe una fuente que confirme hora de reposición de harina integral. Una pregunta al respecto debe responder “No hay una hora de reposición confirmada en las fuentes disponibles”.

NAVEGACIÓN
Onboarding inicial. Después, barra lateral con Inicio, Pedidos, Memoria y Fuentes. Bandeja de decisiones dentro de Inicio. Botón “Reiniciar demo” con confirmación, que restablezca datos, reservas y onboarding. Un enlace “Explorar ejemplo” puede saltar el onboarding cargando las muestras e informándolo.

ONBOARDING, PASO 1: TU CONTEXTO
Myko pregunta: “¿Cómo te llamas?”, “¿Cuál es tu rol?”, “¿Qué te hace perder más tiempo?” y “¿Qué necesitas resolver hoy?”. Nombre por defecto Diego, rol Operaciones. Dificultades: buscar acuerdos, coordinar entregas o entregar el turno. Objetivos: priorizar entregas, revisar un cambio o preparar relevo.
Validar nombre vacío. Resumir las respuestas en una tarjeta editable. Si el objetivo es priorizar entregas, destacarlo después en Inicio; los otros objetivos deben quedar guardados para personalizar las acciones sugeridas. No cambiar datos de pedidos a partir del nombre del usuario.

ONBOARDING, PASO 2: DÓNDE ESTÁ LA INFORMACIÓN
Dos tarjetas: “Cargar muestra de WhatsApp comercial” y “Cargar muestra de Drive operaciones”. Explicar qué aporta cada una. No usar el texto “Cuenta conectada” para una muestra. Mostrar estados no cargada, cargando y muestra disponible.
Una opción “Continuar con información parcial” debe funcionar. Si falta Drive, no mostrar cantidades ni horarios derivados de sus archivos. Si falta WhatsApp, el pedido de D-103 sirve como registro comercial, pero se debe indicar que la conversación original no está disponible.

ONBOARDING, PASO 3: MAPA Y ALCANCE
Representar un mapa sencillo con tarjetas enlazadas: cliente, pedido, compromiso, inventario, entrega y responsable. Al seleccionar una tarjeta, abrir la fuente y su fecha. Evitar una nube de nodos ilegible.
Mostrar una lista equivalente accesible. Indicar “Disponible”, “Falta fuente” o “Necesita revisión” según el estado real de la demo. Mostrar fecha de última lectura como fecha del escenario, no sincronización en tiempo real.
Diego puede consultar pedidos, conversaciones comerciales asignadas, stock y entregas. Costos, nómina y documentos personales no están incluidos en esta demo. No mostrar cifras ni contenido confidencial. “Solicitar acceso” crea una solicitud simulada pendiente; no concede acceso al hacer clic.

ONBOARDING, PASO 4: TU PRIMER RESULTADO
Con ambas muestras cargadas: “Diego, empieza por Hotel Casa Verde. La promesa y los registros operativos no coinciden”. CTA: “Entender y preparar una solución”. Mostrar dos observaciones del mismo pedido, no contarlas como dos pedidos en riesgo.
Con fuentes incompletas, mostrar qué puede y qué no puede evaluarse. La ausencia de una fuente nunca debe hacer aparecer un pedido como seguro o resuelto.

CASO PRINCIPAL
Inicio muestra 3 pedidos, 1 pedido con discrepancias y las decisiones pendientes. Las cifras son derivadas del estado, no valores decorativos. Al abrir P-101, mostrar cantidad y hora comprometidas frente al stock registrado y hora prevista de entrega.
Pregunta sugerida: “¿Qué entrega de hoy debo atender primero y por qué?”. Respuesta: priorizar P-101 por diferencia de 16 sacos y horario 11:00 frente a 14:00, citando W-101/D-103, D-101 y D-102. Expresar “según los registros disponibles”, sin garantizar inventario en tiempo real. El usuario puede escribir la pregunta con variaciones sencillas; no enrutar preguntas arbitrarias a esta respuesta.
Cada cita abre un panel con título, extracto exacto, fecha y responsable. No usar enlaces vacíos ni fuentes que no existan en el dataset. No afirmar un porcentaje arbitrario de confianza.

Botón “Preparar propuesta”. Crear borrador editable para Paula: “Hola, Paula. Al revisar tu pedido encontramos una diferencia con lo acordado: el registro muestra 24 sacos disponibles y la entrega prevista es a las 14:00. ¿Te servirían 24 sacos en ese horario? Los otros 16 necesitan una alternativa que todavía debemos confirmar. Esperamos tu respuesta antes de cambiar el pedido”.
Botón “Aprobar borrador · simulación”. Registrar quién aprobó y mostrar “Borrador aprobado; pendiente de respuesta del cliente. No se envió ningún mensaje real”. No cambiar cantidad, hora comprometida ni estado del riesgo en este momento.

Después de aprobar, habilitar “Simular respuesta del cliente”. Abrir dos opciones claramente ficticias: “Acepta 24 a las 14:00 y cancela 16” y “Mantiene el pedido original”.
Si acepta, crear fuente W-102 con el texto “Acepto 24 sacos a las 14:00; cancela los otros 16”, fecha del escenario 09:15 y autora Paula. Habilitar una vista de revisión que compare original 40/11:00 frente a propuesto 24/14:00, cancelados 16 y fuente W-102. Diego debe pulsar “Confirmar nuevo acuerdo · simulación”.
Solo entonces actualizar P-101 a cantidad acordada 24 y hora 14:00, reservar 24 del stock libre de HI-25, conservar el acuerdo original y marcar “Acuerdo actualizado; entrega pendiente”. La discrepancia queda resuelta según los datos del escenario. Nunca marcar “Entregado” ni “Cliente recibió”.
Si mantiene el pedido, conservar 40/11:00, no reservar ni cambiar el compromiso, mantener el riesgo y preparar una tarea interna para Diego. No inventar una reposición ni una ruta alternativa.

MEMORIA
Mostrar cronología con el compromiso original, las fuentes operativas, el borrador aprobado, la respuesta simulada y la decisión confirmada cuando existan. Separar observación, propuesta y decisión. Crear los eventos una sola vez; recargar la página o hacer doble clic no debe duplicar reservas ni decisiones.
El registro final muestra actor, acción, datos anteriores y nuevos, y referencias de evidencia. Guardar un borrador no convierte su contenido en hecho confirmado.

ESTADOS Y ACCESIBILIDAD
Todos los botones principales deben funcionar. Mantener controles Atrás y Continuar del onboarding. Añadir vacíos comprensibles, carga breve, confirmaciones y errores de validación. Al descargar o retirar una muestra, recalcular las respuestas y dejar visible la falta de evidencia. Las decisiones históricas conservan sus referencias, pero el contenido de una fuente retirada no debe seguir apareciendo como disponible.
No mostrar métricas de ahorro, “cero errores” ni conectores productivos. Revisar teclado, textos largos, foco de modales, escritorio y móvil. Al terminar, indicar qué funciona y qué sigue simulado.

Fin del prompt A.
```

### PROMPT B: los otros dos casos de uso

```text
Amplía el prototipo Mycelium Operaciones con los otros dos casos de uso. Usa el estado central, las fuentes y el diseño existentes. Conserva el recorrido completo de P-101.

CASO 2: EVALUAR UN CAMBIO DE PEDIDO
Desde P-102 y la acción de Inicio “Revisar un cambio”, mostrar cantidad actual 20, propuesta por defecto 30, compromiso 12:00, entrega programada 10:00 y 35 bolsas inicialmente disponibles sin reservar.
Permitir cambiar cantidad por un entero positivo. Calcular capacidad para este pedido = stock libre actual + reserva actual de este mismo pedido. No incluir reservas ajenas. Para 30, la capacidad inicial de 35 permite preparar el cambio; para 40, mostrar faltante de 5 y deshabilitar confirmación hasta cambiar la propuesta. Las validaciones deben reaccionar a los valores del formulario.
Mostrar fuentes D-101, D-102 y D-103 con sus fechas. Indicar “Evaluación según los registros; disponibilidad real pendiente de validación operativa”.
Botón “Confirmar cambio y reserva · simulación”: registrar aprobación, liberar cualquier reserva anterior del mismo pedido y reservar la cantidad nueva de forma atómica. En la primera aprobación a 30, el stock libre CO-1 queda en 5 y la reserva de P-102 en 30. No volver a descontar al recargar ni al confirmar dos veces. Mantener trazabilidad de 20 a 30. Un cambio posterior debe considerar su propia reserva sin duplicarla.
Si no está disponible la fuente de inventario o entregas, mostrar “No se puede completar la evaluación” y no permitir confirmar disponibilidad.

CASO 3: ENTREGAR EL TURNO
Acción “Preparar relevo”. Generar un resumen desde el estado actual: acuerdos actualizados, entregas pendientes, decisiones sin confirmar y responsable de cada siguiente paso. Citar los eventos o fuentes correspondientes.
Si P-101 fue corregido y aceptado: “Hotel Casa Verde: 24 sacos, 14:00, acuerdo confirmado en la demo; entrega pendiente. Diego verifica despacho y entrega”. Si todavía no se confirmó el cambio, seguir mostrando 40/11:00 y el riesgo. Si P-102 pasó a 30, el resumen debe mostrar 30 y su reserva.
Pregunta adicional “¿A qué hora llega la reposición de harina integral?”: responder que no hay una hora confirmada. Permitir preparar una tarea interna para Diego, con vencimiento editable, sin inventar proveedor ni respuesta.
Botón “Guardar relevo”: guardar una versión con fecha, actor, referencias y asuntos pendientes. Botón “Exportar contexto”: descargar JSON legible del contexto autorizado de operaciones, incluyendo fuentes disponibles, pedidos, decisiones confirmadas y pendientes identificados. Excluir información personal y restringida. Identificar archivo y pantalla como demo con datos ficticios.
Explicar en una línea: “El contexto se conserva para que otras herramientas puedan utilizarlo”. La exportación demuestra portabilidad de datos; no debe presentarse como una integración real con Claude, ChatGPT u otra IA.

Actualizar las acciones sugeridas según el objetivo escogido en el onboarding: priorizar entregas, revisar un cambio o preparar relevo. Mantener accesibles los tres casos. No añadir páginas de marketing, pagos o integraciones reales.
```

### PROMPT C: revisión final

```text
Revisa el prototipo Mycelium Operaciones con el siguiente recorrido. Corrige los problemas que encuentres e informa qué comprobaste realmente y qué no pudiste comprobar.

1. Reiniciar demo: 3 pedidos, P-101 con discrepancias, todas las reservas en cero y stock libre HI-25=24, CO-1=35, HP-25=30.
2. Completar onboarding y verificar que nombre y objetivo se conservan al volver atrás y al recargar.
3. Cargar solo una fuente: no deben aparecer hechos derivados de la otra ni un estado falso de seguridad.
4. Con ambas fuentes, abrir las citas de P-101 y comprobar 40, 24, diferencia 16, 11:00 y 14:00. Diferencia de horario no significa retraso consumado a las 09:00.
5. Aprobar solo el borrador: pedido sigue 40/11:00, reserva cero y riesgo abierto.
6. Simular rechazo: permanece el compromiso original y aparece una tarea pendiente.
7. Reiniciar, repetir y simular aceptación; revisar y confirmar: pedido 24/14:00, cancelados 16, reserva 24, stock libre HI-25=0, entrega todavía pendiente.
8. Recargar y volver a pulsar confirmación: no debe duplicar eventos ni reducir stock nuevamente.
9. En P-102, probar 40: faltan 5, no se confirma. Probar 30: al aprobar reserva30 y stock libre CO-1=5. Editar a 25: capacidad35, nueva reserva25 y stock libre10.
10. Generar relevo: cantidades, horarios, responsabilidades y estados coinciden con los pedidos actuales.
11. Preguntar por reposición sin fuente: declarar que no hay confirmación, sin generar una hora.
12. Solicitar acceso restringido: solicitud pendiente, sin habilitar información ni inventar aprobación.
13. Retirar una muestra: respuestas actuales y paneles deben reflejar la falta de fuente.
14. Descargar contexto: JSON válido, datos ficticios, decisiones separadas de propuestas y ausencia de información restringida.
15. Probar escritorio 1366x768, móvil 390 px y navegación por teclado. Revisar textos, foco y desplazamiento de modales.
16. Revisar que nunca se muestre envío real, conexión real, cliente real o entrega realizada por una acción simulada.
```

## 6. Pitch sugerido: aproximadamente tres minutos

**0:00 a 0:30 | El problema**

“En una distribuidora, una venta puede estar confirmada en WhatsApp mientras el almacén y el reparto tienen otra información. Para resolverlo, alguien termina preguntándole a ventas, buscando una hoja y llamando a la dueña. Elegimos Operaciones porque ahí una memoria fragmentada se convierte en una promesa que quizá no se pueda cumplir”.

**0:30 a 1:00 | La persona y el onboarding**

“Este es Diego, coordinador de operaciones de Andina Alimentos. Hoy empieza a usar Mycelium. Myko le pregunta quién es y qué necesita resolver, ubica las fuentes de su trabajo y le muestra qué puede consultar. En la demo cargamos muestras ficticias de conversaciones y archivos operativos. Su primera pantalla ya responde a su objetivo: saber qué entrega necesita atención”.

**1:00 a 1:45 | El descubrimiento**

“Hotel Casa Verde espera 40 sacos antes de las once. El inventario registra 24 y la programación indica las dos de la tarde. Mycelium relaciona las tres fuentes y muestra la discrepancia. Diego puede abrir cada evidencia y revisar cuándo se actualizó. Cuando falta un dato, la herramienta lo dice”.

**1:45 a 2:20 | La acción y la memoria**

“Bolete prepara una propuesta para el cliente. Diego la revisa. Aprobarla todavía no cambia el pedido: falta la respuesta del cliente. Para completar el ejemplo simulamos que acepta 24 sacos a las dos y cancela los restantes. Diego confirma el nuevo acuerdo. La decisión queda registrada con su origen y aparece inmediatamente en el relevo del turno. La entrega sigue pendiente, pero el equipo ya comparte el mismo compromiso”.

**2:20 a 3:00 | Uso diario y viabilidad**

“Nuestros tres usos diarios son priorizar entregas en riesgo, evaluar cambios de pedido y entregar el turno con contexto. El prototipo demuestra el recorrido con datos ficticios y estados coherentes. El siguiente piloto se limitaría a un equipo y un canal comercial autorizado, con una hoja de pedidos y stock. Mediríamos el tiempo para resolver una discrepancia y cuántas consultas adicionales necesita el usuario. Así Mycelium convierte la memoria compartida en una decisión que el siguiente turno puede entender”.

El tiempo del guion es orientativo: ensayarlo con la navegación y ajustarlo al límite oficial del evento, que no consta en el enunciado recibido.

## 7. Qué defender ante el jurado

| Criterio | Peso | Evidencia que muestra la demo |
| --- | --- | --- |
| Impacto | 30% | Un compromiso comercial contradictorio con la operación, detectado y renegociado con evidencia. |
| Innovación | 20% | Relación entre fuentes, contradicción explicada, incertidumbre visible y decisión reutilizada en el relevo. |
| Viabilidad técnica | 20% | Recorrido completo, cálculos coherentes, citas navegables, reservas sin duplicación y estados de aprobación. |
| Implementación | 20% | Alcance inicial pequeño: un equipo, fuentes delimitadas y revisión humana. Las integraciones reales son trabajo posterior. |
| Presentación | 10% | Una persona, un pedido, un conflicto y una decisión con resultado visible. |

Preguntas previsibles:

- **¿En qué se diferencia de un sistema de inventario?** El foco es relacionar lo prometido en conversaciones con el registro operativo y conservar la explicación de cada cambio. Puede convivir con el sistema de inventario existente.
- **¿Qué pasa si la hoja está desactualizada?** La respuesta muestra su fecha y limita su conclusión. En producción, la reserva necesitaría una validación contra la fuente operativa y manejo de cambios concurrentes. La demo no garantiza disponibilidad real.
- **¿Por qué no confirmar automáticamente?** Porque una propuesta y un acuerdo aceptado son hechos diferentes. El flujo preserva esa distinción.
- **¿Cómo funciona con cualquier IA?** El diseño conserva un contexto estructurado independiente del modelo. Aquí demostramos su exportación; conectar un modelo por API o MCP sería una etapa posterior. No prometemos respuestas textualmente idénticas entre modelos.
- **¿Cómo aplicarían permisos de verdad?** Con autenticación y autorización en servidor sobre fuentes, fragmentos y acciones. Ocultar un componente de la interfaz no basta. Aquí solo se prototipa la experiencia de permisos.
- **¿Cómo medirían valor?** Comparar una tarea sin la herramienta y con ella: tiempo para identificar la contradicción, precisión, número de consultas a compañeros y porcentaje de personas que completa el recorrido sin ayuda. Reportar únicamente resultados medidos.

## 8. Piloto posterior al hackathon

Empezar con un equipo de operaciones de 3 a 5 personas, una hoja operativa y un canal comercial autorizado. La integración de WhatsApp requiere evaluar la vía oficial disponible, el alcance de permisos y los datos autorizados; no asumir lectura automática de todos los chats. Para validar inicialmente el recorrido se pueden utilizar exportaciones autorizadas y controladas.

Separar extracción de compromisos, consulta de fuentes, cálculo de disponibilidad, revisión humana y registro de decisión. Las operaciones reales de reserva deben ser atómicas en el sistema que administra el stock. Las acciones externas deben contar con permisos, confirmación y auditoría. Ni el prototipo local ni el starter equivalen por sí solos a esta implementación.

## 9. Beneficios del evento

Según el texto y las capturas proporcionados por el participante:

- Lovable: descuento en el plan mensual Pro 1 de 100 créditos, código COMM-HACKATHON-NDYQ. El porcentaje o importe del descuento no aparece en el material compartido; confirmarlo en el checkout antes de pagar.
- Sol AI Plus: el anuncio sí indica 100% de descuento en el primer mes, código HACKATHON30X, un canje por cuenta y fecha límite 28 de febrero de 2027.

No se verificó ni se aplicó ningún cupón. Para esta propuesta se eligió Lovable como herramienta de construcción. No se ha creado ni publicado aún el prototipo.

## 10. Fuentes y límites

- Enunciado del reto no code compartido por el participante: onboarding, tres casos y prototipo o mockups de al menos uno. Es la referencia para alcance y evaluación.
- Mycelium - Presentación Hackathon.pdf: persona Andina Alimentos, agentes, memoria con fuentes y aprobación humana. Documento adjunto. https://chatgpt.com/library?file_id=libfile_eaf6a66849288191932e890aa73b9cc1&account_id=personal
- Mycelium por dentro - Producto WIP.pdf: ejemplos de interfaz y aviso de que algunas funciones están en desarrollo. Documento adjunto. https://chatgpt.com/library?file_id=libfile_b5b9ba263b2c8191b21e6224cd2824d7&account_id=personal
- Texto pegado(4).txt: transcripción aportada; énfasis en facilitar el onboarding y entregar valor desde el primer día. https://chatgpt.com/library?file_id=libfile_dbe5b877d48c8191a0e4f0ebd374e3eb&account_id=personal
- Base abierta: https://github.com/mycelium-hq/ai-brain-starter
- Guía de inicio: https://mycelium-ai.co/es/primeros-pasos
- Marca, paleta y roles de agentes: https://mycelium-ai.co/press
- Guía oficial de prompts: https://docs.lovable.dev/prompting/prompting-one

Las páginas web se consultaron durante la preparación. La página pública de marca presenta un posicionamiento empresarial más amplio que el material del evento; para esta propuesta se mantiene como referencia el público y el escenario del reto adjunto, y se utiliza el press kit para identidad visual. Las capacidades propuestas no deben presentarse como funciones verificadas del producto actual.
