# Activar el cobro del Plan Pro (nada de esto está hecho)

Primero con credenciales de PRUEBA de Mercado Pago (aplicación propia de Peidagogos, no la de "Peidagogos STEAM").

1. Supabase `peidagogos-org` > SQL Editor: ejecutar `supabase/cobros_mp.sql`. (HECHO 2026-12-30)
2. Publicar la rama `cobro` (pedir permiso).
3. Mercado Pago > Tus integraciones > Webhooks: URL `https://peidagogos.org/api/mp/webhook`,
   evento de pagos de suscripciones (`subscription_authorized_payment`). Copiar la clave secreta.
4. Render > variables: `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `SUPABASE_SERVICE_KEY`
   (las escribe el dueño; no van en git ni en el chat). Precio: `MP_PRECIO_COP` (20000 por defecto).
   Solo durante la prueba: `MP_PAYER_EMAIL_PRUEBA` = correo del comprador de prueba. Quitarla después.
5. Con un comprador de prueba: suscribirse, ver en los registros de Render
   "Webhook MP: cobro ... registrado" y que la cuenta muestre Plan Pro.
6. Probar también un pago rechazado y una cancelación (el plan dura hasta la fecha ya pagada).
7. Solo entonces cambiar a las credenciales reales.

Pendiente: probar la pausa de una suscripción antes de construir los referidos.
