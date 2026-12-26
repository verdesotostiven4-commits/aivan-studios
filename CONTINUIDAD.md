# AIVAN STUDIOS · Continuidad del proyecto

Actualizado el 26 de diciembre de 2026. El objetivo es que un negocio de Galápagos entienda la oferta, elija cómo trabajar con el estudio y envíe su situación antes de la primera reunión.

## Cómo retomar en otro chat

> Continúa solo con AIVAN STUDIOS en verdesotostiven4-commits/aivan-studios. Lee CONTINUIDAD.md en la rama más reciente de este trabajo. Contrasta main, la rama activa y el despliegue de producción de Vercel. Dime qué quedó publicado y qué sigue pendiente. Conserva lo aprobado y empieza por el siguiente cambio que te pida. Antes de cerrar, actualiza la continuidad, guarda el avance en GitHub e indica qué probaste, qué falta y qué commit y despliegue debo revisar.

1. Contrasta la punta de [main](https://github.com/verdesotostiven4-commits/aivan-studios/commits/main/) y la de la rama de trabajo. El rediseño usó `aivan/ajustes-estudio` y la conexión al proyecto nuevo se preparó en `aivan/prueba-supabase`. Si ya está integrada, partir de la versión más reciente de `main`.
2. Compara ese commit con el de producción del proyecto Vercel `aivan-studios`. La [web principal](https://aivan-studios.vercel.app/) y el [panel privado](https://aivan-studios.vercel.app/panel) comparten el proyecto. Un despliegue de vista previa no cambia la web principal.
3. Sigue un solo trabajo de edición a la vez. Guarda cada bloque comprobable en GitHub. Si se interrumpe la conversación, recupera los commits más recientes y comprueba en qué rama quedaron. Las modificaciones locales sin guardar no viajan con el chat.
4. Para pasar el trabajo, registra al final la fecha, rama, cambios, comprobaciones, bloqueos y siguiente paso. Identifica el commit que contiene la actualización con el historial de GitHub. Evita volcar conversaciones, capturas privadas, datos de clientes, tokens o enlaces de acceso.

## Decisiones vigentes

| Sección | Qué se conserva y qué se cambió |
| --- | --- |
| Inicio | Conservar intro, titular y video sin audio. Reel completo de 44,37 s, planificación, edición y boceto. Continúa al volver a la pestaña. Base anterior al rediseño en `8bcc3c8`. |
| Qué es AIVAN | «No solo creamos. Damos dirección a tu negocio.» El texto comienza «AIVAN surgió en Galápagos…». El enlace «Conoce cómo trabajamos» lleva a los tres pasos. Fotos, nombres, tarjetas del equipo y bloque de origen fuera de la página por ahora. Se pueden recuperar del historial. |
| Servicios | Tres botones con carpetas animadas e iconos. AIBRAND incluye identidad, diseños, ilustraciones, afiches y **modelado 3D**. AIMARK ofrece estrategia de contenido, gestión de redes, diagnóstico y asesoría. AIPROD ofrece contenido, fotografía, edición y motion graphics. Las descripciones breves son propuestas para revisar. |
| AIPACKS | Fondo negro, texto blanco y carpetas multicolor. Mini dura 14 días. Pro y Ultra son mensuales. Se muestran sus inclusiones al tocar cada carpeta. Mantener las prestaciones existentes. |
| Secuencia | Solo Marca, Estrategia, Contenido y Resultado. Tarjetas blancas e interactivas sobre un único degradado. |
| Cómo trabajamos | Sustituye a Nuestro método. «Trabajar con nosotros es simple. Te guiamos en cada paso.» Conservar el párrafo «Cada proyecto sigue un proceso claro…», el recorrido recto y tres pasos. Nos reunimos, Creamos contigo y Entregamos. Mantener la interacción «Lo que se ve / Lo que hay detrás». |
| Galería | Sin sección de avatares. Mantener las seis referencias actuales hasta que lleguen cuatro o seis piezas propias. Orientación vertical recomendada de 1080 × 1440 px, proporción 3 a 4. Priorizar marketing y producción. |
| Cierre | Primer acercamiento integrado, enlaces de WhatsApp, Instagram @aivan_studios y correo. Alexander confirmó el mismo número para llamar desde el pie de página. Cierre pequeño con eslogan y logos blancos sobre negro, créditos y enlaces legales. |

## Formulario y panel

El recorrido sigue `components/BriefForm.tsx` → `app/api/brief/route.ts` → función existente `submit-brief` → tabla `leads` → `components/PanelClient.tsx`. La referencia de Google sirvió para las preguntas. El sitio recibe la solicitud sin redirigir a Google.

- Se incluyeron las 13 preguntas del negocio sin solicitar correo. Se conserva el nombre de contacto, WhatsApp y la aceptación de privacidad. La opción sin redes hace innecesario indicar un usuario.
- `lib/first-contact.ts` valida y agrupa las respuestas adicionales en líneas con rótulos en los campos existentes de desafío y objetivo. La ficha privada reconstruye preguntas y respuestas. Mantener la compatibilidad con fichas anteriores. Las migraciones se aplicaron exclusivamente a la cuenta nueva.
- El equipo usa el enlace privado y un PIN de cuatro dígitos validado en el servidor. La sesión verificada dura siete días y el enlace se puede revocar. No incluir aquí el PIN, su hash ni el enlace secreto. Ver [instrucciones del panel](supabase/setup/README.md).
- La confirmación nueva requiere que el servicio devuelva un identificador de registro. Ante un error o duplicado, se conservan las respuestas mientras la página siga abierta. No prometer que sea imposible perder datos.

## Pendientes en orden de prioridad

1. Mantener el proyecto anterior separado. Comprobar qué datos históricos necesitan recuperarse si vuelve a estar disponible. No se han copiado solicitudes antiguas.
2. Conservar **Bumbbled Regular** en «evolucionar.», «Damos dirección» y «entendiendo.» con degradado, en «explorar.» en blanco, y en el cierre rotativo «crecer», «conectar», «evolucionar» sin puntos y con degradado. El texto actual del método ya no contiene «propósito». Stiven confirmó el permiso de uso web. La copia web de app/fonts contiene los glifos necesarios para las expresiones vigentes; se verificó su cobertura para el cierre. Regenerarla desde el TTF original si cambia el texto y se necesitan otras letras.
3. Conservar la paleta del minimanual y el logo vectorial existente. Alexander comentó al cierre de la llamada que un logo se veía estirado y que enviaría dos archivos. No especificó las dos variantes. Solo reemplazarlos si llegan. Los HEX son códigos de color opcionales para precisar los tonos del manual. Revisar descripciones cortas con el equipo.
4. Recibir los clips finales numerados, con el lugar del reel actual en el orden de reproducción, y las piezas con textos del carrusel. Mantener el material vigente hasta que llegue el nuevo.
5. Cuando se elija el dominio, configurar DNS, URL canónica y el enlace privado de acceso al panel. No se eligió ni compró dominio en esta entrega.

## Última revisión

- 26 de diciembre de 2026 · Rama `aivan/panel-pin-seguro`. Se añade una pantalla de acceso AIVAN, PIN enmascarado con teclado numérico y envío automático al completar cuatro dígitos. El enlace privado original sigue siendo necesario. `panel-equipo` exige PIN al abrir sesión y `pin_verified` en cada operación de lectura o escritura. Las sesiones antiguas no verificadas dejan de ser válidas al desplegar la función. Se conserva el plazo de siete días. La migración `panel_pin_segundo_factor` añade tablas privadas con RLS y función RPC exclusiva de `service_role`, con intentos serializados, bloqueo de 15 minutos tras cinco errores y verificador bcrypt configurado fuera de GitHub. No se modifican datos de clientes, la web pública, el formulario ni las prestaciones del panel. Pruebas SQL transaccionales correctas: acceso sin PIN, errores, umbral de bloqueo, desbloqueo, revocación, sesión antigua y permisos del servidor. Producción verificada: `fb5d180`, Vercel `dpl_CMBDq9mFT9pb66DGjouBipBNViuK` READY, GitHub Actions exitoso, Edge Function `panel-equipo` versión 2 con JWT activo. Prueba de navegador de escritorio con enlace temporal: PIN incorrecto rechazado, PIN correcto abrió automáticamente las solicitudes y cerrar sesión volvió a bloquear la vista. Se eliminaron el enlace y sus sesiones de prueba; permanece el enlace real del equipo. No se editaron registros de clientes. Verificación visual en teléfono físico pendiente. Próximo paso: que el equipo vuelva a abrir el enlace original e introduzca el PIN.

- 26 de diciembre de 2026 · Integración selectiva desde `instant-lab-mobile-only-2026` a `aivan/footer-aipacks-integracion`, sobre `2f57c20`. Cierre rotativo con Bumbbled y degradado de marca, centrado con ancho natural y sin puntos; logos cuadrados originales de KIUBO y byStiven, alineados, más pequeños que AIVAN. AIPACKS: al volver a tocar se cierra y retorna a su carpeta normal, también con ratón encima; desplazamiento mínimo según el área visible, buscando mostrar el inicio de las inclusiones sin ocultar las carpetas. En pantallas muy bajas no siempre cabe toda la ficha a la vez. Se mantienen los textos, prestaciones, enlaces y todas las demás secciones; no se mezcló la rama completa ni se cambiaron el panel, formulario, APIs, Supabase o configuración.
- Cinco pruebas unitarias de geometría aprobadas y GitHub Actions `AIVAN CI` exitoso para `1736d5d`; vista previa Vercel `dpl_3g3BstUXHQzRYGP1GbbZEgTcq9tb` READY, respuesta HTTP 200 con el nuevo cierre y logos. La vista previa requiere autenticación; confirmar interacción visual en la versión pública después de integrar, especialmente en teléfonos y ventanas bajas. Próximo paso: comprobar despliegue de producción y recoger los materiales pendientes de Alexander y Andrea.

- 26 de diciembre de 2026 · `main` · Panel interno. La bandeja y la ficha se muestran en paralelo en escritorio. En vistas de hasta 860 px se abre una ficha por vez. Preguntas en negrita agrupadas por objetivos, negocio y presencia. El filtro y el selector de estado comparten colores y etiquetas. Las notas tienen su propia pestaña. Los borradores solo viven en la pestaña abierta y se separan por solicitud. «Cerrar sesión» pide confirmación.
- Se conserva el enlace privado y el contrato con la API. Sin cambios en la portada, el formulario, la base ni la autenticación. Pasaron las cinco pruebas locales. Se probó la interfaz con datos simulados a 320, 390, 440, 920 y 1363 px, incluidos cambios de estado, notas y cierre de sesión. Se comprobó que un nombre largo no desborda la lista y que una búsqueda sin tildes encuentra coincidencias. La rama `aivan/revision-interfaz-panel` contiene una simulación y una ruta de prueba, nunca integrarla en producción.
- Al retomar, confirmar la versión de `main` en Vercel. Si el equipo desea probar la persistencia de una nota o estado real, hacerlo con una solicitud de prueba autorizada y verificarla tras recargar. Esta revisión no modificó datos reales.

- 25 de diciembre de 2026 · En «Presencia», «Indica el lugar» recupera el ancho completo del campo de texto. Solo las opciones de selección y las casillas conservan los 18 px. Pasaron las cuatro pruebas de primer contacto, incluida la de «Otro» con Floreana. Al verificar en la web, elegir «Otro», escribir un lugar y comprobar que se conserva al avanzar y volver. No hace falta enviar una solicitud.

- 25 de diciembre de 2026 · Rama `aivan/prueba-supabase`. Tablas de solicitudes, notas, enlaces y sesiones con permisos restringidos. Probados en una transacción el acceso autorizado y el rechazo de lectura externa. Funciones submit-brief y panel-equipo desplegadas. Se conserva WhatsApp bajo el formulario y se añade el botón para llamar a Alexander en el pie.
- La prueba del navegador en Vercel confirmó la recepción de las 13 respuestas, el enlace privado, la persistencia de estado y notas y el cierre de sesión. Se corrigió el reingreso al pegar el enlace en la misma pestaña. Verificar la versión publicada al retomar el proyecto.
- Para repetir las pruebas locales, usar `node --experimental-strip-types --test tests/*.mjs` con Node 22.14 o posterior y `npm run typecheck` y `npm run build` con dependencias instaladas.
