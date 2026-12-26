# AIVAN STUDIOS · Continuidad del proyecto

Actualizado el 25 de diciembre de 2026. El objetivo es que un negocio de Galápagos entienda la oferta, elija cómo trabajar con el estudio y envíe su situación antes de la primera reunión.

## Cómo retomar en otro chat

> Continúa solo con AIVAN STUDIOS en verdesotostiven4-commits/aivan-studios. Lee CONTINUIDAD.md en la rama más reciente de este trabajo. Contrasta main, la rama activa y el despliegue de producción de Vercel. Dime qué quedó publicado y qué sigue pendiente. Conserva lo aprobado y empieza por el siguiente cambio que te pida. Antes de cerrar, actualiza la continuidad, guarda el avance en GitHub e indica qué probaste, qué falta y qué commit y despliegue debo revisar.

1. Contrasta la punta de [main](https://github.com/verdesotostiven4-commits/aivan-studios/commits/main/) y la de la rama de trabajo. En esta entrega se usó `aivan/ajustes-estudio`. Si ya está integrada, partir de la versión más reciente de `main`.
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
| Cierre | Primer acercamiento integrado, enlaces de WhatsApp, Instagram @aivan_studios y correo. Cierre pequeño con eslogan y logos blancos sobre negro, créditos y enlaces legales. |

## Formulario y panel

El recorrido sigue `components/BriefForm.tsx` → `app/api/brief/route.ts` → función existente `submit-brief` → tabla `leads` → `components/PanelClient.tsx`. La referencia de Google sirvió para las preguntas. El sitio recibe la solicitud sin redirigir a Google.

- Se incluyeron las 13 preguntas del negocio sin solicitar correo. Se conserva el nombre de contacto, WhatsApp y la aceptación de privacidad. La opción sin redes hace innecesario indicar un usuario.
- `lib/first-contact.ts` valida y agrupa las respuestas adicionales en líneas con rótulos en los campos existentes de desafío y objetivo. La ficha privada reconstruye preguntas y respuestas. Mantener la compatibilidad con fichas anteriores. No se cambió la base ni se aplicaron migraciones.
- El panel sigue usando el enlace de acceso al correo autorizado. Hay estados, notas por solicitud y avisos opcionales. No exponer las respuestas al público. Los nombres de las variables de Vercel y el README no bastan para verificar la disponibilidad real de Supabase.
- La confirmación nueva requiere que el servicio devuelva un identificador de registro. Ante un error o duplicado, se conservan las respuestas mientras la página siga abierta. No prometer que sea imposible perder datos.

## Pendientes en orden de prioridad

1. Stiven decidió continuar con una cuenta nueva de Supabase. Queda pendiente el alta y la conexión. Seguir el [plan de instalación para un proyecto vacío](supabase/setup/README.md) sin modificar el [proyecto original](https://supabase.com/dashboard/project/nfwteklhqnkzlqnnhtem). Probar primero la recepción y el panel en un entorno separado y revisar si hay solicitudes anteriores que recuperar antes del cambio de producción.
2. Conservar **Bumbbled Regular** solo en «evolucionar.», «Damos dirección» y «entendiendo.» con degradado y en «explorar.» en blanco. El texto actual del método ya no contiene «propósito». Stiven confirmó el permiso de uso web. La copia web de app/fonts contiene los glifos necesarios para estas cuatro expresiones. Regenerarla desde el TTF original si cambia el texto y se necesitan otras letras.
3. Conservar la paleta del minimanual y el logo vectorial existente. Alexander comentó al cierre de la llamada que un logo se veía estirado y que enviaría dos archivos. No especificó las dos variantes. Solo reemplazarlos si llegan. Los HEX son códigos de color opcionales para precisar los tonos del manual. Revisar descripciones cortas con el equipo.
4. Recibir los clips finales numerados, con el lugar del reel actual en el orden de reproducción, y las piezas con textos del carrusel. Mantener el material vigente hasta que llegue el nuevo.
5. Cuando se elija el dominio, configurar DNS, URL canónica y las direcciones de retorno de acceso al panel. No se eligió ni compró dominio en esta entrega.

## Última revisión

- 25 de diciembre de 2026 · La rama `aivan/prueba-supabase` prepara el cambio de base. Producción sigue en `b04fb71`. Falta crear la cuenta nueva y conectarla. No se han instalado tablas ni cambiado variables de Vercel.
- La prueba separa el destino del formulario y del panel respecto de producción. El enlace de acceso vuelve al mismo origen en la vista previa. Las cinco pruebas locales de `node --experimental-strip-types --test tests/*.mjs` pasan. Sin ajustes de vista previa se bloquea el envío. Seguir [el plan de instalación](supabase/setup/README.md) y verificar con una solicitud ficticia en el nuevo proyecto antes de cambiar producción.

- 25 de diciembre de 2026 · Se sustituyó Pacifico por Bumbbled Regular local en la rama de trabajo. Se comprobó que los contornos y anchos de los 20 caracteres usados coinciden con los del TTF original. La paleta, los logos, los videos y las fotos se mantienen en espera de material nuevo. Para verificar la publicación, comparar el commit de la fuente con la producción de Vercel.

- La versión `f7035d0` de `main` llegó a producción. GitHub Actions pasó y se verificó la portada a 320, 390 y 430 px. Los cambios posteriores de documentación y preparación de Supabase no crean una cuenta ni cambian el destino de los datos.
- El borrador SQL coincide con los 18 campos que envía la función, los ocho estados y los campos de fichas y notas. Las cuatro pruebas de datos pasaron. Aún no se ha ejecutado el SQL en PostgreSQL ni se ha comprobado un envío real. El siguiente paso es conectar Supabase con acceso a la organización elegida.
- 25 de diciembre de 2026 · Rama `aivan/ajustes-estudio`. Cambios visuales en `decad90` y formulario y panel en `91d092b`. La revisión de contraste, accesibilidad, pruebas y documentación en `9608e28` llegó a producción y se verificaron la portada y el acceso al panel.
- Se revisaron servicios a 320 px, paquetes a 390 px y formulario a 430 px. El titular de portada sobresalía en 320 px. Se ajustó la escala móvil y se permitió el salto de línea para fuentes grandes. Comprobar el último commit de esta rama frente a producción.
- Vercel compiló las vistas previas. En Chrome de escritorio se recorrieron las categorías, las tres carpetas de paquetes, las cuatro etapas del formulario, el caso sin redes y el regreso al paso anterior. No se envió una solicitud real.
- Para repetir las pruebas de datos con Node 22.14 o posterior, ejecutar `node --experimental-strip-types --test tests/first-contact.mjs`. Ejecutar también `npm run typecheck` y `npm run build` con dependencias instaladas. El ensayo de guardado se hizo con almacenamiento simulado. Queda pendiente comprobarlo en Supabase.
