# Cambios

Las versiones siguen [SemVer](https://semver.org/lang/es/).

## 0.8.0 — 2026-12-14

* **Android: la biblioteca ya no declara `SYSTEM_ALERT_WINDOW` ni
  `USE_FULL_SCREEN_INTENT`.** Junto a `REQUEST_INSTALL_PACKAGES`, Play Protect
  bloquea la app como dañina. Una app que quiera volver a abrirse sola tras
  actualizarse declara `SYSTEM_ALERT_WINDOW` en su manifiesto; sin él queda la
  notificación «se actualizó — toca para abrirla» y nunca se pide el permiso.
  Las apps que lo quitaban con `tools:node="remove"` pueden dejarlo (no estorba).

## 0.7.0 — 2026-11-30

* **Hub: personas acotadas a unas apps**, como las llaves (`apps` en
  `POST /v1/usuarios` y en el nuevo `PATCH /v1/usuarios/:id`; vacío = todas).
  Para darle a un programador de un cliente el panel entero de sus apps
  (obligatorias, retirar, borrar versiones, equipos, ajustes, firma, sus propias
  llaves) sin que vea las demás.
* **Una credencial acotada no administra la organización**: usuarios, correo de
  salida y apps nuevas piden admin sin acotar. Una llave `admin` acotada ya no
  sirve para sacar una llave sin acotar: solo ve, saca y revoca llaves de sus apps.
* **Cambiar la firma registrada** de una app (`PATCH /v1/apps/:app` con `firma`,
  64 hex; vacía la fija el próximo APK), también en el panel (Ajustes). Para la
  app que pasó a otra llave cuando los equipos ya la tienen instalada.
* Rol y apps de una persona se leen de la base en cada petición: quitarle acceso
  (o borrarla) vale al instante, sin esperar a que venza su sesión.
* Arreglo: `PATCH /v1/apps/:app` sin `aviso_minutos` fallaba con `aviso_minutos`.
* Migración `0006` (`apps` en `apk.usuario`). Los clientes no cambian.

## 0.6.0 — 2026-11-26

* **Hub: aviso por versión.** `aviso_minutos` al publicar (`?aviso_minutos=0`) o
  con `PATCH /v1/apps/:app/versiones/:build` (`null` vuelve al de la app). La
  consulta da el de la versión ofrecida si lo tiene. Un arreglo urgente sale sin
  la cuenta regresiva de la app y sin tocar su ajuste.
* **Hub: versión puente para mudar una app a otro hub** sin reinstalar.
  `?mudanza=https://hub-nuevo` (solo llave `admin`): acepta un APK que ya
  pregunta al hub nuevo, si ese hub sirve el mismo APK (mismo sha256). Los
  equipos lo instalan desde aquí y desde entonces le preguntan al otro.
* Migración `0005` (columnas `aviso_minutos` y `mudanza` en `apk.version`). Los
  clientes no cambian.

## 0.5.3 — 2026-11-24

* **Android/Flutter:** `UpdateService.ocupado(bool)` (Android: `ocupado(v)`):
  la app dice que la persona está a mitad de algo. Si la cuenta regresiva de
  una actualización con aviso vence mientras tanto, no instala (instalar cierra
  la app y se perdería lo escrito): espera a que la app diga `false` y entonces
  instala. Sin llamarlo no cambia nada (materia-prima, 24-nov: aviso de 10 a
  1 minuto sin borrar lo que se está haciendo).

## 0.5.2 — 2026-11-24

* **Android:** una versión ya bajada cuando era opcional se vuelve requerida (o
  cambia sus notas o su aviso) en cuanto el hub lo dice, sin volver a bajarla.
  Antes el equipo se quedaba con lo que dijo el hub al bajarla y nunca
  bloqueaba, ni cerrando la app (jf-paradas, 24-nov: 6 equipos con la 1.3.4
  bajada y sin pantalla de actualizar).
* **Flutter:** `UpdateVersion` y `UpdateService.versionInstalada()`: la
  versión instalada a la vista («v1.3.7»); `UpdateVersion.esquina(service)`
  la pone abajo a la izquierda de todas las pantallas sin tapar toques.

## Sin versión — 2026-11-18

* **Hub:** permiso de llave `publicar_opcional`: publica como `publicar`, pero
  solo versiones no obligatorias (subir con `requerido` o marcar obligatoria
  una ya subida da 403 `solo_opcional`). Para la llave de un programador de
  fuera.

## 0.5.1 — 2026-11-17

* **Android:** el aviso único de «Mostrar sobre otras apps» no sale si la app
  quitó `SYSTEM_ALERT_WINDOW` de su manifiesto (`tools:node="remove"`, que
  hace falta para que Play Protect no la marque como dañina).

## 0.5.0 — 2026-11-17

Actualización con aviso: la versión se baja sola y, antes de instalarla, la
persona ve una cuenta regresiva (hub, cliente de Android y de Flutter).

* **Hub:** columna `apk.app.aviso_minutos` (migración 0004, 0–240, 0 por
  defecto), que viaja en la consulta (`aviso_minutos`) y se cambia con
  `PATCH /v1/apps/:app`.
* **Android:** con aviso, al terminar de bajar arranca la cuenta (sobrevive a un
  reinicio del proceso; si su hora pasó con la app cerrada, un minuto más de
  aviso), una notificación fija con el reloj hacia atrás («Actualización X en
  10 min», tocarla instala ya) y `Estado.instalaEn`. A cero instala: sin
  preguntar si Android lo deja; si no, el instalador del sistema, que antes de
  Android 10 se abre aunque la app esté detrás; en Android 10+ con la app detrás,
  al volver al frente. Manda sobre `autoInstalar`. `Ajustes.avisoMinutos` (-1 =
  el hub) lo pisa.
* **Flutter:** `UpdateEstado.instalaEn` y `restante()`, `UpdateService(avisoMinutos:)`,
  `updateTextoCuenta()` y `UpdateBanner` con la cuenta segundo a segundo.

## 0.4.0 — 2026-10-19

La app vuelve a abrirse sola después de actualizarse (cliente de Android y de
Flutter; el hub no cambia).

Instalar una versión nueva mata el proceso y Android no lo reabre. Abrir la
pantalla desde el receptor de `MY_PACKAGE_REPLACED` lo bloquea Android 10+
(`Background activity launch blocked`). Medido en un Samsung A55 con Android 16:
`startActivity` desde el receptor, desde un servicio en primer plano y desde un
`PendingIntent` de actividad entregado por el instalador quedan bloqueados; una
notificación de pantalla completa con la pantalla encendida solo avisa. Lo que
sí pasa es una **ventana transparente de 1 px** (`TYPE_APPLICATION_OVERLAY`)
visible: con ella `startActivity` se permite (`BAL_ALLOW_NON_APP_VISIBLE_WINDOW`),
y esa ventana exige que la persona active **«Mostrar sobre otras apps»** para la
app, una vez, en Ajustes.

* **Se abre sola** si la app tiene ese permiso; antes de Android 10, siempre.
* **Si no, una notificación** «<app> se actualizó — toca para abrirla» (con
  pantalla completa, si la pantalla está apagada o bloqueada) y un botón «Que se
  abra sola» que lleva a Ajustes. Se quita en cuanto la app se abre.
* **Un aviso, una sola vez**, al iniciar: «Que <app> se abra sola al
  actualizarse», con un toque a Ajustes. Todo sin que la app haga nada más.
* La decisión se anota en disco ANTES de instalar y vale 10 min: el proceso que
  recibe `MY_PACKAGE_REPLACED` es otro y no conoce los ajustes. Si la instalación
  no sigue (falla, hace falta confirmar) se borra. Una app sin pantalla de
  entrada (un servicio) no se abre.
* Ajustes: `reabrir` (`true`) y `avisarReabrirSola` (`true`); en Flutter,
  `UpdateService(reabrir: …)`, `reabreSola()` y `pedirReabrirSola()`; en
  Android, `Actualizacion.reabreSola` y `pedirReabrirSola(context)`. El intent
  de apertura lleva el extra `com.chalonasoft.apkserver.REABIERTA_TRAS_ACTUALIZAR`.
* Permisos nuevos en el manifiesto de la biblioteca: `SYSTEM_ALERT_WINDOW` y
  `USE_FULL_SCREEN_INTENT`.

## 0.3.0 — 2026-10-16

Instaladores de Windows. Una app puede ser de Windows y publicar su MSI; los
programas instalados preguntan y bajan igual que las apps de Android.

### Hub

* **Apps de Windows** (migración `0003_windows.sql`): `POST /v1/apps` acepta
  `plataforma: "windows"` (por defecto `android`). Su publicación es un MSI
  (`POST /v1/apps/:app/versiones?build=N&version=X`, el cuerpo es el archivo):
  el hub no abre el MSI, así que `build` y `version` son obligatorias y solo se
  comprueba que sea un MSI por sus primeros bytes. `paquete` (opcional) es el
  UpgradeCode y lo fija la primera versión, como el `applicationId`.
* **Firma del publicador**: `firma` (opcional, base64) se guarda tal cual y se
  reparte como `firma_publicador` en la consulta: el programa instalado la
  verifica con la llave pública que lleva dentro antes de instalar. Un MSI sin
  firma de código no tiene un sistema que lo haga por él, como Android con el APK.
* Las versiones dicen su `formato` (`apk` o `msi`); el MSI se baja de
  `/archivos/<sha256>.msi` (`application/x-msi`) y `/install/:app` lleva a él.
  La ficha pública de una app dice su `plataforma`.

### Panel

* «Nueva app» pregunta la plataforma; la página `/i/:app` de una app de Windows
  ofrece «Descargar el instalador» con los pasos de Windows y sin QR.

## 0.2.1 — 2026-10-09

Correo de salida por organización y, con él, «¿Olvidaste tu clave?». En el
cliente Flutter, la tarjeta de «lista» deja de hablar de un almacén.

### Hub

* **Correo de salida de cada organización** (migración `0002_correo.sql`):
  `GET`/`PUT /v1/org/correo`, solo quien administra; la clave no vuelve nunca y
  guardar sin ella deja la que estaba; `{"quitar": true}` lo borra.
  `POST /v1/org/correo/prueba` le manda uno de prueba a quien lo pide. El
  cliente SMTP es propio, con `dart:io` (TLS 465, STARTTLS 587), sin
  dependencias nuevas: el mismo de device-track.
* **Las invitaciones salen por ese correo.** `POST /v1/usuarios` y
  `POST /v1/usuarios/:id/invitacion` traen `envio`: `null` sin correo de
  salida, `{enviado: true, para}` o `{enviado: false, error, detalle}`. El
  enlace se devuelve igual. A quien ya entraba, el correo es de «clave nueva»,
  no de invitación.
* **«¿Olvidaste tu clave?»**: `POST /v1/auth/recuperar {correo}` manda, por el
  correo de salida de la organización de esa persona, el mismo enlace de la
  invitación, de un solo uso y que vence en una hora. Contesta siempre
  `{"pedido": true}`, exista o no la cuenta, y no espera al correo. Frenos: 5
  por minuto por IP y 3 por hora por correo.
* `GET /salud` suma `recuperar`: si alguna organización tiene correo de salida.
* El enlace vencido (`POST /v1/auth/activar`) dice cómo pedir otro.
* CORS acepta `PUT` (el icono de una app y el correo de salida).

### Panel

* «¿Olvidaste tu clave?» en la entrada, solo cuando el hub puede mandar el
  enlace.
* Pantalla **Organización** (quien administra), con el correo de salida y su
  prueba.
* Usuarios dice si el enlace salió por correo o si hay que compartirlo a mano.

### Cliente Flutter

* La tarjeta y el aviso de «lista» (`UpdateTarjeta`, `UpdateAccion`) ya no
  dicen «Lo que esté a medio contar ya está guardado en el servidor»: era cosa
  de un almacén y salía en todas las apps. Ahora dicen solo que la app se
  cierra al instalar; la app que quiera añadir algo lo pasa en `nota`
  (`updateTextoListo(nota)` arma el texto).

## 0.2.0 — 2026-10-09

Una sola biblioteca de actualización para cualquier app Android, y el proyecto
dice una vez a qué hub va.

### Clientes

* **`cliente/android`, biblioteca nueva**: toda la lógica de actualizarse, en
  Kotlin, para cualquier app (nativa o Flutter). Escucha el WebSocket, pregunta
  cada hora y al volver la red, baja en segundo plano con la pantalla apagada y
  retoma lo cortado, comprueba tamaño y **sha256** e instala sin preguntar desde
  Android 12. Antes la lógica estaba en Dart dentro del plugin de Flutter, y
  cada app nativa tenía su copia.
* **Notificación de «lista»** al terminar de bajar. Al tocarla se instala, y si
  hace falta la persona (falta «Permitir de esta fuente», o Android pide
  confirmar) sale la pantalla del sistema. Se queda hasta que la versión se
  instala; un receptor de `MY_PACKAGE_REPLACED` la quita, con el APK, en cuanto
  la app se actualiza. Con `notificarDescarga`, una callada con el avance.
* **El hub y la app van en el `build.gradle.kts`** (`manifestPlaceholders`
  `apkServerHub` y `apkServerApp`, por sabor), y la biblioteca los lee del
  manifiesto. Sin ellos la app no compila; con el hub vacío no se actualiza.
* **Lo bajado sobrevive al proceso**: si la app se cierra, al volver el APK
  sigue listo. Una versión que el hub deja de ofrecer (retirada) se borra.
* Ajustes para apps de fondo: `soloWifi`, `autoInstalar`, `puedeInstalar`,
  `quizas()`, `pingSegundos`, `esperaMaxAvisosMs`.
* `apk_server_flutter` 0.2.0 compila la biblioteca dentro del plugin. Su API en
  Dart sigue igual (`UpdateService`, `UpdateTarjeta`, `UpdateBanner`,
  `UpdateAccion`); `servidor` y `app` pasan a opcionales (salen del
  manifiesto), suma `urlInstalar`, y `UpdateEstado` trae `build` y `falta`. Sale
  `UpdateInstalador` y ya no depende de `open_filex`, `package_info_plus` ni
  `path_provider`. Arreglado: dos toques seguidos a «Instalar» podían armar dos
  instalaciones.
* La clave de la instalación se conserva al pasar de la 0.1 (o de los
  actualizadores nativos de antes): para el panel es el mismo equipo. Probado
  en Android 15: una app con la 0.1.2 se actualizó sola a una con la 0.2.0 y
  siguió con su clave.
* **`publicar`**: `dart run apk_server_flutter:publicar --apk …` (o
  `apk_server:publicar`) lee del APK a qué hub y a qué app va y lo sube.
  Comprueba `--build`/`--version`, revisa todos los sabores antes de subir el
  primero y tiene `--simular`.
* `apk_server` (Dart) suma `ApkInfo` (lee paquete, versión, firma y los
  meta-data de un APK) y depende de `crypto`.

### Hub

* Usa el lector de APK de `cliente/dart`, que ahora también lee los meta-data.
* Rechaza el APK cuyo manifiesto dice que es de otra app (`app_distinta`) o
  que pregunta a otro hub (`hub_distinto`).

## 0.1.2 — 2026-10-08

### Hub

* El WebSocket de avisos va sin compresión. dart:io contestaba
  `permessage-deflate` con `client_max_window_bits` aunque el cliente no lo
  hubiera pedido, y OkHttp (el socket de una app Android nativa) cortaba con
  1010: esas apps nunca quedaban conectadas y solo se enteraban de una
  versión nueva por el sondeo de cada hora.
* Sirve `.jpg` como `image/jpeg`.

### Sitio

* La portada y el README explican en simple qué es y cómo funciona; lo
  técnico queda al final. Resumen en inglés al principio del README.
* El enlace de una invitación ya usada lleva a entrar al panel, y el de
  cambiar la clave reconoce a quien ya tiene la sesión abierta.
* El botón «Panel» de la barra ya no sale gris y la documentación no queda
  pegada al borde en el teléfono.

### Clientes

* `apk_server_flutter`: una descarga que se cortaba se quedaba en error y nada
  la volvía a arrancar hasta reabrir la app —el sondeo y los avisos entregan
  cada build una sola vez, y esa ya se había entregado—. Visto el 2026-10-08
  con una versión obligatoria del WMS: el aviso llegó y las dos terminales
  empezaron a bajar, pero a una la cortó un cambio de punto de acceso en 26 de
  61 MB y ahí se quedó, sin que la tarjeta dijera nada. Ahora:
  * La descarga sigue desde donde se cortó (`Range`; el hub ya lo atendía). El
    pedazo lleva la huella de la URL y solo se retoma con el mismo archivo; al
    final se comprueba el tamaño que dijo el hub.
  * 45 s sin recibir nada es un corte (`UpdateInstalador.sinDatos`): antes una
    conexión colgada dejaba la descarga «bajando» para siempre.
  * `UpdateService` reintenta solo, volviendo a preguntar (así se entera de
    que la versión se retiró o de que salió otra), a los 5 s, 15 s, 30 s,
    1 min, 2 min y después cada 5 min (`esperasReintento`), y en cuanto el
    WebSocket reconecta.
  * El estado de error de una descarga lleva la versión y el progreso, y
    `UpdateTarjeta` lo enseña: «Se cortó la descarga… Sigue sola», con
    «Reintentar ahora». Probado en una Zebra TC56 (Android 8.1).

## 0.1.1 — 2026-10-07

### Hub

* Un equipo recién instalado figuraba como desconectado aunque tuviera el
  WebSocket abierto. La app abre el socket y hace su primera consulta a la
  vez; el socket solía llegar antes, cuando la fila del equipo todavía no
  existía, y la marca de «conectado» no encontraba nada que marcar. Ahora la
  consulta toma el estado del registro de sockets vivos. Visto con la primera
  terminal real (un emulador con Android 15).

## 0.1.0 — 2026-10-07

Primera versión. Nace del mecanismo de actualización de las apps de Chalona,
que vivía dentro de su plataforma (APK en la base de datos, consulta con la
sesión de la persona) y aquí pasa a ser un servicio aparte, con su propia base
y sin depender de nada de Chalona.

### Hub

* Publicar con un `POST` del APK tal cual. El hub lee del APK el paquete, el
  `versionCode`, el `versionName`, los SDK y el certificado de firma, y rechaza
  otro paquete, otra firma o una build repetida con otro contenido.
* APK en disco, con su sha256 por nombre: URL de descarga inmutable, con
  `Range` y caché para siempre.
* Consulta de versión pública que anota la instalación (clave, ANDROID_ID,
  modelo, Android, contexto de la app). Una build obligatoria obliga a todo el
  que esté por debajo, aunque después salgan otras opcionales.
* WebSocket de avisos: al publicar, retirar o marcar obligatoria, las apps
  conectadas preguntan en el acto; el equipo figura conectado mientras el
  socket vive.
* Organizaciones, personas por invitación (enlace de un solo uso), llaves de
  API acotables a unas apps, registro cerrado por defecto.
* Órdenes de consola `org`, `invitar`, `llave` y `migrar`.

### Sitio

* Presentación, documentación del API, panel (apps, versiones, equipos, llaves,
  usuarios) y página de instalación `/i/<app>` con código QR.

### Clientes

* `cliente/dart` (`apk_server`): consulta y WebSocket, sin dependencias.
* `cliente/flutter` (`apk_server_flutter`): descarga, instalación sin preguntar
  en Android 12+ con `PackageInstaller`, datos del equipo y widgets de estado.
