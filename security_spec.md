# Especificación de Seguridad Firestore — Forja 5D

## 1. Invariantes de Datos (Data Invariants)
1. **Propiedad estricta y privada**: Todo documento en `/users/{userId}` y `/users/{userId}/logs/{logId}` pertenece exclusivamente al usuario autenticado con `request.auth.uid == userId` y `request.auth.token.email_verified == true`.
2. **Master Gate en subcolección**: Un registro de ejercicio en `/users/{userId}/logs/{logId}` no puede crearse, leerse por ID, actualizarse ni eliminarse si el documento padre `/users/{userId}` no existe o no pertenece al mismo `request.auth.uid`.
3. **Campos inmortales**: `ownerId` y `createdAt` son inmutables tras la creación.
4. **Integridad temporal del servidor**: `createdAt` debe ser igual a `request.time` al crear, y `updatedAt` debe ser igual a `request.time` al crear y actualizar.
5. **Validación de claves estricta (Anti-Shadow Fields)**: Todas las creaciones validan `hasAll` y `hasOnly`. Las actualizaciones se dividen en acciones explícitas con `affectedKeys().hasOnly(...)`.
6. **Límites de tamaño y tipo (Anti-DoW)**: Todos los strings y listas imponen límites `.size()`. Los IDs cumplen `^[a-zA-Z0-9_\-]+$` y máximo 128 caracteres.
7. **Consultas seguras en listas**: No existe `allow list` en `/users` (previene enumeración). En `/users/{userId}/logs`, `allow list` exige `request.auth.uid == userId && resource.data.ownerId == request.auth.uid`.
8. **Aislamiento de PII**: No se almacenan emails, teléfonos ni direcciones en Firestore; cada usuario solo puede acceder a su propio subárbol `/users/{uid}`.

## 2. Los "Dirty Dozen" Payloads (12 ataques que deben ser rechazados con `PERMISSION_DENIED`)
1. **Identity Spoofing (create `/users/victim`)**: Usuario `alice` intenta crear `/users/bob` con `ownerId: 'bob'`.
2. **Owner Forgery (create `/users/alice` con `ownerId: 'bob'`)**: `alice` intenta inyectar `ownerId: 'bob'` en su propio doc.
3. **Shadow Field Injection (create `/users/alice`)**: Payload válido + campo extra `isAdmin: true`.
4. **Shadow Update Injection (update `/users/alice`)**: Actualización de `settings` que añade `role: 'superuser'`.
5. **Immutable Field Tampering (update `/users/alice`)**: Intentar cambiar `ownerId` o `createdAt` en un doc existente.
6. **Client Timestamp Spoofing (create `/users/alice`)**: Enviar `createdAt: new Date('2020-01-01')` en lugar de `serverTimestamp()`.
7. **Email Unverified Bypass**: Usuario autenticado con `email_verified: false` intenta leer o escribir `/users/alice`.
8. **ID Poisoning**: Crear `/users/alice/logs/${'a'.repeat(300)}` o un `logId` con espacios/caracteres inválidos (`"bad id!$"`).
9. **Value Poisoning en Update**: Actualizar `startDate` con `"no-es-fecha"` o `settings.soundEnabled` con string `"si"`.
10. **Orphan Subcollection Write**: Intentar crear `/users/alice/logs/log_1` sin que exista el documento padre `/users/alice`.
11. **Cross-User Read/List**: Usuario `alice` intenta ejecutar `get` o `list` sobre `/users/bob/logs`.
12. **Unbounded Array / Payload Overflow**: Enviar `sets` con 50 elementos (> 15) o `exerciseName` de 500 caracteres (> 120).

## 3. Verificación Automatizada
Ver archivo `/firestore.rules.test.ts` para la suite de pruebas contra el emulador de Firestore que valida estos 12 casos.
