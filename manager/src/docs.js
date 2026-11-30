// Fuente única de la documentación del API.
//
// De aquí sale la página de documentación del sitio Y el archivo `docs/api.md`
// del repositorio (`npm run docs`). Con dos fuentes, una de las dos miente a
// los tres meses.

export const intro = {
  titulo: 'API de apk-server',
  texto:
    'Todo lo que hace el panel se puede hacer por API. La base es la dirección de tu hub ' +
    'y las respuestas son JSON. Lo que usan los equipos (consultar, bajar, instalar, el ' +
    'WebSocket) va sin credencial; lo que cambia algo (publicar, administrar) la pide.',
}

export const autenticacion = [
  {
    titulo: 'Llave de API',
    texto:
      'Para los scripts de publicación y el CI. Va en `authorization: Bearer cak_...` ' +
      '(también se acepta `x-api-key`). No caduca; se revoca desde el panel o por API. ' +
      'Se puede acotar a unas apps.',
    ejemplo: 'curl -H "authorization: Bearer cak_ab12cd34_..." https://TU-HUB/v1/apps',
  },
  {
    titulo: 'Permisos de una llave',
    texto:
      '`publicar` sube versiones y cambia sus notas, si son obligatorias o si están retiradas · ' +
      '`publicar_opcional` igual, pero solo versiones no obligatorias (con `requerido` da 403 `solo_opcional`) · ' +
      '`leer` lista apps, versiones y equipos · `admin` abre todo el API, incluidos usuarios y llaves.',
  },
  {
    titulo: 'Sesión de persona',
    texto:
      'La del panel. `POST /v1/auth/login` devuelve un JWT que dura siete días y viaja en la ' +
      'misma cabecera. A las personas se las invita: el administrador genera un enlace y la ' +
      'persona pone su propia clave. Si la organización tiene correo de salida, el enlace le ' +
      'llega por correo, y quien olvidó su clave pide otro desde la entrada («¿Olvidaste tu clave?»).',
  },
  {
    titulo: 'Sin credencial',
    texto:
      'La ficha de una app, la consulta de versión, la descarga del APK, `/install/<app>` y el ' +
      'WebSocket. Un equipo nuevo no tiene ninguna credencial, y lo que se reparte —un APK— es ' +
      'público en cuanto sale. Lo que se protege es publicar.',
  },
]

export const clientes = [
  {
    titulo: 'Android: actualizarse solo',
    texto:
      'La biblioteca de `cliente/android` sirve para cualquier app Android, nativa o Flutter. ' +
      'Consulta, se entera por WebSocket y baja el APK en segundo plano, con la pantalla apagada y ' +
      'retomando lo cortado. Al terminar comprueba tamaño y sha256 y saca una notificación ' +
      '«Actualización X lista — toca para instalarla», que se queda hasta que se instala. Si la ' +
      'descarga se corta o pasa 45 s sin recibir nada, no se abandona: vuelve a preguntar y sigue ' +
      'desde donde quedó (`Range`) a los 5 s, 15 s, 30 s, 1 min, 2 min y después cada 5 min, o en ' +
      'cuanto vuelve la red. En Android 12+, si la persona ya permitió instalar desde la app, ' +
      'instala sin diálogo (la app se cierra y queda en la versión nueva); si no, al tocar la ' +
      'notificación sale la pantalla del sistema. Cada consulta lleva la clave de la instalación, ' +
      'el ANDROID_ID, el modelo y lo que la app ponga en `contexto`: es lo que se ve en la pestaña ' +
      'Equipos. El hub y la app van una vez en el `build.gradle.kts` de la app (por sabor): de ahí ' +
      'los lee la biblioteca y, del APK, el comando de publicar. Ver `cliente/android/README.md`.',
    lenguaje: 'kotlin',
    ejemplo: `// android/app/build.gradle.kts
manifestPlaceholders["apkServerHub"] = "https://TU-HUB"
manifestPlaceholders["apkServerApp"] = "inventario"

// una app nativa
ApkServer.de(this).iniciar()   // pregunta ya, cada hora y al llegar un aviso`,
  },
  {
    titulo: 'Flutter',
    texto:
      'El paquete `apk_server_flutter` (en `cliente/flutter`) es esa biblioteca más ' +
      '`UpdateService` y los widgets (`UpdateTarjeta`, `UpdateBanner`, `UpdateAccion`).',
    ejemplo: `# pubspec.yaml
dependencies:
  apk_server_flutter:
    git:
      url: https://github.com/pedromateodesarrollo/apk-server
      path: cliente/flutter
      ref: v0.2.1

// main.dart
final update = UpdateService(
  contexto: () => {'empresa': sesion.empresa, 'usuario': sesion.nombre},
);
update.iniciar();   // pregunta ya, cada hora y al llegar un aviso

Scaffold(bottomNavigationBar: UpdateBanner(update), ...)`,
  },
  {
    titulo: 'Publicar desde el proyecto',
    texto:
      '`dart run apk_server_flutter:publicar --apk <archivo>` (o `dart run apk_server:publicar` ' +
      'desde `cliente/dart`) lee del APK a qué hub y a qué app va, comprueba `--build` y ' +
      '`--version` si se dan, y lo sube con la llave de `APK_SERVER_LLAVE`. Con varios `--apk` ' +
      '(un sabor cada uno) revisa todos antes de subir el primero. `--simular` dice qué haría.',
    lenguaje: 'bash',
    ejemplo: `APK_SERVER_LLAVE=cak_... dart run apk_server_flutter:publicar \\
  --apk build/app/outputs/flutter-apk/app-release.apk --build 84 --notas "Arreglos"`,
  },
  {
    titulo: 'Dart puro: solo el protocolo',
    texto:
      'El paquete `apk_server` (en `cliente/dart`) sabe preguntar y escuchar el WebSocket, sin ' +
      'Flutter ni nada de Android. También lee un APK (`ApkInfo`, el mismo lector que usa el hub) ' +
      'y lo publica.',
    ejemplo: `final a = ApkActualizador(
  servidor: 'https://TU-HUB',
  app: 'inventario',
  buildActual: () async => 84,
  instalacion: claveGuardada,
);
a.disponible.listen((v) => print('hay \${v.version} en \${v.url}'));
a.iniciar();
a.conectarAvisos();`,
  },
]

export const grupos = ['Equipos', 'Publicar', 'Apps', 'Equipos instalados', 'Usuarios y llaves', 'Organización']

const version = `{
  "build": 84,
  "version": "1.55.0",
  "requerido": true,
  "notas": "Arreglos de la toma",
  "sha256": "5c91542e…",
  "bytes": 54662850,
  "paquete": "com.ejemplo.inventario",
  "min_sdk": 24,
  "publicado": "2026-10-07T20:54:47Z",
  "ruta": "/archivos/5c91542e….apk",
  "url": "https://TU-HUB/archivos/5c91542e….apk"
}`

export const puntos = [
  // ------------------------------------------------------------- equipos
  {
    grupo: 'Equipos',
    metodo: 'POST',
    ruta: '/v1/apps/:app/consulta',
    acceso: 'público',
    resumen:
      'Lo que pregunta una app instalada: «tengo la build N, ¿hay algo?». De paso deja anotada ' +
      'la instalación. `requerido` es verdadero si alguna versión por encima de la build actual ' +
      'es obligatoria, aunque la última no lo sea.',
    cuerpo: [
      ['build', 'entero', 'sí', 'El `versionCode` instalado.'],
      ['instalacion', 'texto', 'no', 'Clave de la instalación (8–100 caracteres, la genera la app). Sin ella no se anota nada.'],
      ['huella', 'texto', 'no', 'El ANDROID_ID. Si la app se reinstala, la fila del equipo se reusa.'],
      ['version', 'texto', 'no', 'El `versionName` instalado.'],
      ['modelo', 'texto', 'no', 'Modelo del equipo.'],
      ['fabricante', 'texto', 'no', ''],
      ['android', 'entero', 'no', 'Nivel de SDK de Android.'],
      ['contexto', 'objeto', 'no', 'Lo que la app quiera contar (empresa, usuario…). Hasta 4 KB.'],
    ],
    respuesta: `{
  "build_actual": 80,
  "actualizar": true,
  "requerido": true,
  "version": ${version.replace(/\n/g, '\n  ')}
}`,
  },
  {
    grupo: 'Equipos',
    metodo: 'GET',
    ruta: '/v1/apps/:app/ultima',
    acceso: 'público',
    resumen: 'La misma respuesta que la consulta, sin anotar nada. Para mirar a mano o desde un script.',
    consulta: [['build', 'entero', '', 'La build contra la que comparar (0 si se omite).']],
    ejemplo: 'curl "https://TU-HUB/v1/apps/inventario/ultima?build=80"',
  },
  {
    grupo: 'Equipos',
    metodo: 'GET',
    ruta: '/v1/ws?app=:app&instalacion=:clave',
    acceso: 'público',
    resumen:
      'WebSocket de la app instalada. Al publicar (o retirar, o marcar obligatoria) llega ' +
      '`{"tipo":"version","app","build","requerido"}` y la app consulta. Mientras está abierto, ' +
      'el equipo figura como conectado; al cerrarse queda la hora en que se vio por última vez. ' +
      'El hub manda ping cada 30 s; un cliente que no pueda contestar pings de protocolo puede ' +
      'mandar `{"tipo":"ping"}` y recibe `{"tipo":"pong"}`.',
  },
  {
    grupo: 'Equipos',
    metodo: 'GET',
    ruta: '/archivos/:sha256.apk',
    acceso: 'público',
    resumen:
      'El APK. La URL lleva el sha256 del contenido: no cambia nunca y se cachea para siempre. ' +
      'Admite `Range` (un teléfono que pierde la señal retoma donde iba). Una versión retirada ' +
      'responde 410.',
  },
  {
    grupo: 'Equipos',
    metodo: 'GET',
    ruta: '/install/:app',
    acceso: 'público',
    resumen:
      'Redirige al APK de la última versión. Es la URL estable para instalar en un equipo nuevo ' +
      '(la de la página `/i/:app` y su código QR).',
  },
  {
    grupo: 'Equipos',
    metodo: 'GET',
    ruta: '/v1/apps/:app',
    acceso: 'público',
    resumen: 'Ficha pública de la app: nombre, descripción, paquete, icono y la última versión.',
  },

  // ------------------------------------------------------------- publicar
  {
    grupo: 'Publicar',
    metodo: 'POST',
    ruta: '/v1/apps/:app/versiones',
    acceso: 'llave con `publicar` o persona',
    resumen:
      'Sube un APK. El cuerpo es el archivo tal cual. El hub lee del APK el `applicationId`, el ' +
      '`versionCode`, el `versionName`, los SDK y el certificado de firma, y lo rechaza si el ' +
      'paquete o la firma no son los de la app (los fija la primera versión), o si esa build ' +
      'ya existe con otro contenido. Si el APK trae la biblioteca de Android, también lee a qué ' +
      'hub y a qué app dice que va (`apkServerHub`, `apkServerApp`) y lo rechaza si no son este ' +
      'hub y esta app: los equipos nunca verían esa publicación. Repetir la misma publicación no ' +
      'es error: devuelve la versión con `ya_estaba`. Al terminar avisa por WebSocket a los ' +
      'equipos conectados.',
    consulta: [
      ['notas', 'texto', '', 'Lo que ve quien actualiza.'],
      ['requerido', '1', '', 'Obligatoria: nadie se queda por debajo de esta build.'],
      ['build', 'entero', '', 'Opcional: si se da y no es la del APK, se rechaza.'],
      ['version', 'texto', '', 'Opcional: igual, contra el `versionName`.'],
      ['aviso_minutos', '0–240', '', 'Opcional: la cuenta regresiva de **esta** versión, en lugar de la de la app (p. ej. `0` para un arreglo urgente).'],
      ['mudanza', 'URL', '', '**Versión puente** a otro hub (solo llave `admin`). El APK pregunta ya a ese hub (`apkServerHub`) y se acepta aquí si ese hub ya sirve **el mismo APK** (mismo sha256: mismo paquete y misma firma). Los equipos lo instalan desde aquí y desde entonces le preguntan al otro.'],
    ],
    ejemplo: `curl -X POST "https://TU-HUB/v1/apps/inventario/versiones?build=84&notas=Arreglos" \\
  -H "authorization: Bearer cak_..." \\
  --data-binary @build/app/outputs/flutter-apk/app-release.apk`,
    respuesta: `{ …la versión…, "avisadas": 12 }`,
  },
  {
    grupo: 'Publicar',
    metodo: 'POST',
    ruta: '/v1/apps/:app/versiones (Windows)',
    acceso: 'llave con `publicar` o persona',
    resumen:
      'Si la app es de `plataforma: "windows"`, el cuerpo es su instalador MSI. El hub no lo abre: ' +
      'solo comprueba que sea un MSI por sus primeros bytes, así que `build` y `version` las dice ' +
      'quien publica. `paquete` es el UpgradeCode y lo fija la primera versión. `firma` es la firma ' +
      'del publicador: se reparte como `firma_publicador` en la consulta para que el programa ' +
      'instalado la verifique con la llave pública que lleva dentro antes de instalar (un MSI sin ' +
      'firma de código no tiene un sistema que lo haga por él). La versión sale con ' +
      '`formato: "msi"` y se baja de `/archivos/<sha256>.msi`.',
    consulta: [
      ['build', 'entero', 'sí', 'Sube en cada versión: es lo que se compara.'],
      ['version', 'texto', 'sí', 'La que ve la gente.'],
      ['paquete', 'texto', '', 'UpgradeCode del MSI; uno distinto al de la primera versión se rechaza.'],
      ['firma', 'texto', '', 'Firma del publicador en base64 (16–1024 caracteres). El hub no la interpreta.'],
      ['notas', 'texto', '', 'Lo que ve quien actualiza.'],
      ['requerido', '1', '', 'Obligatoria.'],
    ],
    ejemplo: `curl -X POST "https://TU-HUB/v1/apps/mi-programa/versiones?build=3&version=0.3.0&firma=MEUCIQ…%3D%3D" \\
  -H "authorization: Bearer cak_..." --data-binary @MiPrograma-0.3.0.msi`,
    respuesta: `{ …la versión…, "formato": "msi", "firma_publicador": "MEUCIQ…==", "avisadas": 3 }`,
  },
  {
    grupo: 'Publicar',
    metodo: 'PATCH',
    ruta: '/v1/apps/:app/versiones/:build',
    acceso: 'llave con `publicar` o persona',
    resumen:
      'Cambia `notas`, `requerido` o `retirada` (true deja de ofrecerla y de servirla; false la ' +
      'devuelve). Los equipos conectados reciben el aviso y vuelven a consultar.',
    cuerpo: [
      ['notas', 'texto', 'no', ''],
      ['requerido', 'booleano', 'no', ''],
      ['retirada', 'booleano', 'no', ''],
      ['aviso_minutos', 'entero o null', 'no', '0–240 para esta versión; `null` vuelve al de la app.'],
    ],
  },
  {
    grupo: 'Publicar',
    metodo: 'DELETE',
    ruta: '/v1/apps/:app/versiones/:build',
    acceso: 'admin',
    resumen: 'Borra una versión ya retirada y su APK del disco (si ninguna otra lo usa). No tiene vuelta.',
  },
  {
    grupo: 'Publicar',
    metodo: 'GET',
    ruta: '/v1/apps/:app/versiones',
    acceso: 'llave con `leer` o persona',
    resumen: 'Todas las versiones, con descargas y cuántos equipos tienen cada una (últimos 30 días).',
  },

  // ----------------------------------------------------------------- apps
  {
    grupo: 'Apps',
    metodo: 'GET',
    ruta: '/v1/apps',
    acceso: 'llave con `leer` o persona',
    resumen: 'Las apps de la organización, con su última versión, espacio y equipos (vistos, al día y conectados).',
  },
  {
    grupo: 'Apps',
    metodo: 'POST',
    ruta: '/v1/apps',
    acceso: 'admin de la organización',
    resumen:
      'Crea una app. El `slug` es global en el hub (va en las URL públicas) y no se cambia. Una ' +
      'app por `applicationId`: dos sabores con distinto paquete son dos apps.',
    cuerpo: [
      ['slug', 'texto', 'sí', 'Minúsculas, números y guiones; hasta 63.'],
      ['nombre', 'texto', 'sí', ''],
      ['descripcion', 'texto', 'no', ''],
      ['plataforma', 'texto', 'no', '`android` (por defecto, APK) o `windows` (instalador MSI). No se cambia.'],
    ],
  },
  {
    grupo: 'Apps',
    metodo: 'PATCH',
    ruta: '/v1/apps/:app',
    acceso: 'admin',
    resumen:
      'Cambia `nombre`, `descripcion`, `aviso_minutos` o `firma`. `firma` es el SHA-256 del certificado (64 hex, ' +
      'el que da `apksigner verify --print-certs`; se aceptan los `:`): desde ahí solo entran APK firmados con esa ' +
      'llave. Sirve cuando la app pasó a otra llave y los equipos ya la tienen instalada. Vacía, la fija el próximo APK.',
  },
  {
    grupo: 'Apps',
    metodo: 'PUT',
    ruta: '/v1/apps/:app/icono',
    acceso: 'admin',
    resumen: 'Sube el icono (PNG, JPEG o WebP, hasta 512 KB; el tipo se mira en los bytes). `DELETE` lo quita.',
  },
  {
    grupo: 'Apps',
    metodo: 'DELETE',
    ruta: '/v1/apps/:app',
    acceso: 'admin',
    resumen: 'Borra una app sin versiones.',
  },

  // ------------------------------------------------------ equipos instalados
  {
    grupo: 'Equipos instalados',
    metodo: 'GET',
    ruta: '/v1/apps/:app/instalaciones',
    acceso: 'llave con `leer` o persona',
    resumen:
      'Los equipos que consultaron en los últimos `dias` (90 por defecto), conectados primero, ' +
      'y el reparto por build.',
    consulta: [['dias', 'entero', '', '1 a 3650.']],
  },
  {
    grupo: 'Equipos instalados',
    metodo: 'PATCH',
    ruta: '/v1/apps/:app/instalaciones/:id',
    acceso: 'persona',
    resumen: 'Le pone `nombre` a un equipo («Terminal 3 — recepción»).',
  },
  {
    grupo: 'Equipos instalados',
    metodo: 'DELETE',
    ruta: '/v1/apps/:app/instalaciones/:id',
    acceso: 'admin',
    resumen: 'Olvida un equipo (si vuelve a consultar, reaparece).',
  },

  // ------------------------------------------------------ usuarios y llaves
  {
    grupo: 'Usuarios y llaves',
    metodo: 'POST',
    ruta: '/v1/auth/login',
    acceso: 'público',
    resumen: 'Entra con `correo` y `clave`. Devuelve `{token, usuario}`.',
  },
  {
    grupo: 'Usuarios y llaves',
    metodo: 'GET',
    ruta: '/salud',
    acceso: 'público',
    resumen:
      'Si el hub y su base contestan. `recuperar` es verdadero si alguna organización tiene ' +
      'correo de salida: el panel lo usa para ofrecer «¿Olvidaste tu clave?» en la entrada.',
    respuesta: '{ "ok": true, "servicio": "apk-server", "registro": "cerrado", "recuperar": true }',
  },
  {
    grupo: 'Usuarios y llaves',
    metodo: 'POST',
    ruta: '/v1/auth/recuperar',
    acceso: 'público',
    resumen:
      '«¿Olvidaste tu clave?». Con el `correo`, si tiene cuenta y su organización tiene correo de ' +
      'salida, le manda por ese correo un enlace para poner una clave nueva (el mismo de la ' +
      'invitación, de un solo uso, que vence en 1 hora; el enlace anterior deja de servir). ' +
      'Contesta siempre `{"pedido": true}`, exista o no el correo: no sirve para averiguar quién ' +
      'tiene cuenta. Frenos: 5 por minuto por IP y 3 por hora por correo (`429`).',
    respuesta: '{ "pedido": true }',
  },
  {
    grupo: 'Usuarios y llaves',
    metodo: 'POST',
    ruta: '/v1/usuarios',
    acceso: 'admin de la organización',
    resumen:
      'Invita a una persona (`correo`, `nombre`, `rol`: `admin` o `editor`, y `apps`: lista de apps a las que ' +
      'queda acotada; vacía = todas). Una persona acotada ve y administra solo esas apps (con rol `admin`: también ' +
      'ajustes, firma, borrar versiones y sus propias llaves, acotadas a esas apps), y no administra la organización ' +
      '(usuarios, correo de salida, apps nuevas: *admin de la organización*, es decir admin sin acotar). Devuelve `enlace`, ' +
      'de un solo uso y por 7 días, para que ponga su clave. Si la organización tiene correo de ' +
      'salida, además se lo manda; `envio` dice qué pasó: `null` sin correo de salida (el enlace ' +
      'se comparte a mano), `{enviado: true, para}` o `{enviado: false, error, detalle}` (el ' +
      'enlace sirve igual).',
    respuesta: '{ "id": 7, "correo": "ana@ejemplo.com", …, "enlace": "https://TU-HUB/#/activar/…", "envio": { "enviado": true, "para": "ana@ejemplo.com" } }',
  },
  {
    grupo: 'Usuarios y llaves',
    metodo: 'PATCH',
    ruta: '/v1/usuarios/:id',
    acceso: 'admin de la organización',
    resumen:
      'Cambia `rol` y `apps` de una persona. Vale desde su petición siguiente (rol y apps se leen de la base, no del token).',
  },
  {
    grupo: 'Usuarios y llaves',
    metodo: 'POST',
    ruta: '/v1/usuarios/:id/invitacion',
    acceso: 'admin de la organización',
    resumen:
      'Otro enlace para la misma persona (el anterior deja de servir). También sirve para que ' +
      'ponga una clave nueva. Devuelve `enlace` y `envio`, como al invitar.',
  },
  {
    grupo: 'Usuarios y llaves',
    metodo: 'POST',
    ruta: '/v1/auth/activar',
    acceso: 'público',
    resumen:
      'Con el `token` del enlace (de la invitación o de «¿Olvidaste tu clave?») y la `clave` ' +
      'nueva. Devuelve la sesión. Si el enlace venció o ya se usó, `410 invitacion_vencida`.',
  },
  {
    grupo: 'Usuarios y llaves',
    metodo: 'POST',
    ruta: '/v1/llaves',
    acceso: 'admin',
    resumen:
      'Crea una llave (`nombre`, `permisos`, `apps`). La llave completa se ve solo en esta ' +
      'respuesta; se guarda hasheada.',
  },
  {
    grupo: 'Usuarios y llaves',
    metodo: 'DELETE',
    ruta: '/v1/llaves/:id',
    acceso: 'admin',
    resumen: 'Revoca una llave. La fila se queda: explica quién publicó qué.',
  },

  // ------------------------------------------------------------ organización
  {
    grupo: 'Organización',
    metodo: 'GET',
    ruta: '/v1/org/correo',
    acceso: 'admin de la organización',
    resumen:
      'El correo de salida de la organización, sin la clave: `clave_puesta` dice si hay una. ' +
      'Con él salen las invitaciones y los enlaces de «¿Olvidaste tu clave?».',
    respuesta:
      '{ "host": "smtp.gmail.com", "puerto": 587, "seguridad": "starttls", ' +
      '"remitente": "avisos@ejemplo.com", "usuario": "avisos@ejemplo.com", "nombre": "apk-server de Ejemplo", ' +
      '"clave_puesta": true, "configurado": true }',
  },
  {
    grupo: 'Organización',
    metodo: 'PUT',
    ruta: '/v1/org/correo',
    acceso: 'admin de la organización',
    resumen:
      'Guarda el correo de salida. La clave no vuelve nunca; si no viene, o viene vacía, se queda ' +
      'la que estaba. `{"quitar": true}` lo borra. Devuelve lo mismo que el `GET`.',
    cuerpo: [
      ['host', 'texto', 'sí', 'El servidor SMTP (`smtp.gmail.com`).'],
      ['puerto', 'entero', 'sí', 'Suele ser 587 (STARTTLS) o 465 (TLS).'],
      ['seguridad', 'texto', 'no', '`starttls` (por defecto), `tls` o `ninguna` (solo en una red propia).'],
      ['remitente', 'texto', 'sí', 'La dirección del «De:».'],
      ['usuario', 'texto', 'no', 'Para autenticar; sin él no se autentica.'],
      ['clave', 'texto', 'no', 'En Gmail, una contraseña de aplicación.'],
      ['nombre', 'texto', 'no', 'El nombre que se ve en el «De:».'],
    ],
  },
  {
    grupo: 'Organización',
    metodo: 'POST',
    ruta: '/v1/org/correo/prueba',
    acceso: 'admin (persona)',
    resumen:
      'Manda un correo de prueba a quien lo pide. Si el servidor no lo acepta, `502` con lo que ' +
      'contestó (`correo_autenticacion`, `correo_conexion`, `correo_tls`…).',
    respuesta: '{ "enviado": true, "para": "tu@ejemplo.com" }',
  },
]

export const errores = [
  [400, '`apk_invalido`', 'Lo subido no es un APK que se pueda leer (el mensaje dice por qué).'],
  [400, '`build_no_coincide`', 'La build dicha en la consulta no es la del APK.'],
  [401, '`no_autenticado`', 'Falta la credencial o no es válida.'],
  [403, '`sin_permiso`', 'La llave no tiene el permiso que hace falta.'],
  [404, '`app_no_existe`', 'No hay una app con ese nombre (o no es de tu organización).'],
  [409, '`paquete_distinto`', 'El APK es de otro `applicationId` que la app.'],
  [409, '`app_distinta`', 'El manifiesto del APK dice que es de otra app (`apkServerApp`).'],
  [409, '`hub_distinto`', 'El manifiesto del APK pregunta a otro hub (`apkServerHub`).'],
  [400, '`mudanza`', '`mudanza` no es una dirección https, o es este mismo hub.'],
  [409, '`mudanza_hub`', 'El APK no pregunta al hub de `mudanza`.'],
  [409, '`mudanza_sin_apk`', 'El hub de `mudanza` no sirve ese mismo APK: publícalo allá primero.'],
  [400, '`aviso_minutos`', 'Fuera de 0–240.'],
  [400, '`firma_invalida`', 'La firma no es un SHA-256 en hex (64 caracteres).'],
  [409, '`firma_distinta`', 'El APK está firmado con otra llave: los equipos no podrían actualizar.'],
  [409, '`build_repetida`', 'Esa build ya está publicada con otro APK.'],
  [410, '`retirada`', 'Se pidió el APK de una versión retirada.'],
  [410, '`invitacion_vencida`', 'El enlace para poner la clave venció o ya se usó.'],
  [413, '`apk_grande`', 'Pasa del tope del hub (`APK_MAX_APK_MB`).'],
  [429, '`demasiadas_consultas`', 'Más de 240 consultas por minuto desde la misma IP.'],
  [429, '`demasiados_intentos`', 'Entrar, activar o «¿Olvidaste tu clave?» demasiadas veces seguidas.'],
  [502, '`correo_*`', 'El servidor de correo no aceptó el de prueba (el mensaje dice qué contestó).'],
]
