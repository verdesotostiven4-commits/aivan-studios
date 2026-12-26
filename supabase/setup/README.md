# Solicitudes de AIVAN

El proyecto nuevo contiene las tablas de [primer acercamiento](nuevo-proyecto.sql) y [acceso privado](acceso-equipo.sql). Ambas instalaciones están registradas en Supabase. No volver a aplicarlas en la base activa. Mantener aparte la base anterior hasta comprobar si existen solicitudes pendientes de recuperar.

## Datos y acceso

- El visitante envía cuatro pasos a `/api/brief`. La función `submit-brief` valida el contacto, comprueba el consentimiento y registra la solicitud. Solo se confirma un envío con identificador devuelto por el servidor.
- El enlace del equipo incluye un secreto de 32 bytes aleatorios en el fragmento. No colocar el enlace en Git, en documentación, en analítica ni en direcciones de consulta. Para alta o renovación, generar el secreto con un generador criptográfico y guardar en `panel_links.digest` solo el SHA-256 hexadecimal del texto hexadecimal de 64 caracteres. Entregar el enlace por un canal privado.
- La pantalla elimina el fragmento antes de validar la entrada y pide PIN. La función `panel-equipo` comprueba la huella del enlace y el PIN mediante la RPC privada `panel_open_with_pin`. Solo una sesión marcada `pin_verified` puede consultar o modificar solicitudes. La cookie segura HttpOnly caduca a los siete días. Cada consulta comprueba que el enlace siga activo. La ruta pública `/panel` por sí sola no concede acceso. Las sesiones anteriores requieren abrir de nuevo el enlace e introducir el PIN.
- El enlace es compartido. Las notas aparecen como «Equipo AIVAN». No identifica al autor individual. Para invalidar el enlace y todas las sesiones asociadas, fijar `revoked_at` en la fila correspondiente de `panel_links`. El cierre de sesión finaliza solo la sesión del dispositivo.
- No hay cuentas de correo que dar de alta. Las tablas de enlaces y sesiones no tienen acceso para visitantes ni usuarios autenticados de la API pública. El acceso del servidor se limita a las operaciones previstas por la función. Los avisos del navegador son opcionales con la pestaña abierta. La lista y las notas se refrescan cada 30 segundos con la pestaña visible y al regresar a ella.

## Configuración

1. Desplegar ambas funciones de Supabase con verificación JWT. La clave privilegiada solo se usa en el entorno de las funciones. En Vercel, `SUPABASE_BRIEF_ANON_KEY` es la clave JWT anon del proyecto, destinada a las solicitudes del servidor. Nunca usar service_role en Vercel.
2. La rama `aivan/prueba-supabase` tiene sus variables de Preview separadas, `NEXT_PUBLIC_SUPABASE_PREVIEW_URL` y `NEXT_PUBLIC_SUPABASE_PREVIEW_PUBLISHABLE_KEY`. Verificar un envío ficticio y un enlace temporal con revocación. Retirar ambos datos de prueba al terminar.
3. Producción lee `AIVAN_SUPABASE_URL` y `AIVAN_SUPABASE_PUBLISHABLE_KEY`. Usar claves del mismo proyecto. Al publicar, cerrar el acceso de la vista previa a la base nueva y probar la recepción de producción. El código nunca reenvía a la base anterior como alternativa si falla la recepción.

## PIN del equipo

La migración `panel_pin_segundo_factor` corresponde a [pin-equipo.sql](pin-equipo.sql); no reaplicarla en la base activa. Las tablas de configuración e intentos tienen RLS sin políticas públicas y permisos exclusivos del servidor. La configuración contiene únicamente un hash bcrypt generado fuera del repositorio. Nunca incluir el PIN, el hash ni un enlace privado en el código o la continuidad. Cinco errores por enlace provocan un bloqueo de 15 minutos, incluso con solicitudes simultáneas. La prueba transaccional [prueba-pin.sql](prueba-pin.sql) usa un PIN ficticio y revierte todos sus cambios. Si se rota el PIN, configurar el nuevo hash en la base privada y revocar las sesiones verificadas en una operación controlada; no modificar solicitudes ni notas.
