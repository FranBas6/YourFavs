<p align="center">
  <img src="public/logo_yourfavs.png" alt="YourFavs" width="120" />
</p>

<h1 align="center">YourFavs</h1>

<p align="center">
  <b>Todo lo que ves, en un solo sitio.</b><br />
  Una web para llevar las películas y series que ves, episodio a episodio, descubrir qué ver
  después y compartirlo con tus amigos.
</p>

<p align="center">
  <a href="README.md">English</a> · <b>Español</b> · <a href="https://yourfavs.app/">yourfavs.app</a>
</p>

<p align="center">
  <img alt="Astro 5" src="https://img.shields.io/badge/Astro-5%20SSR-3B82F6?style=flat-square&logo=astro&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3B82F6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3B82F6?style=flat-square&logo=supabase&logoColor=white" />
  <img alt="TMDB" src="https://img.shields.io/badge/datos-TMDB-3B82F6?style=flat-square&logo=themoviedatabase&logoColor=white" />
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Workers-3B82F6?style=flat-square&logo=cloudflare&logoColor=white" />
  <img alt="pgTAP" src="https://img.shields.io/badge/tests%20de%20base%20de%20datos-370-3B82F6?style=flat-square&logo=postgresql&logoColor=white" />
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/movil-portada-oscuro.jpg" />
    <img src=".github/readme/movil-portada-claro.jpg" alt="Portada: lo de hoy y «Estás viendo», con el siguiente episodio de cada serie" width="250" />
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/movil-serie-oscuro.jpg" />
    <img src=".github/readme/movil-serie-claro.jpg" alt="Ficha de serie: temporadas con tu progreso y la tira de episodios coloreada por su nota" width="250" />
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/movil-episodio-oscuro.jpg" />
    <img src=".github/readme/movil-episodio-claro.jpg" alt="Ficha de episodio: fotograma, fecha, nota y tu progreso en la temporada" width="250" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/movil-mensajes-oscuro.jpg" />
    <img src=".github/readme/movil-mensajes-claro.jpg" alt="Chat con una amiga: «¿Qué vemos?» y un plan de peli para el sábado" width="250" />
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/movil-favoritos-oscuro.jpg" />
    <img src=".github/readme/movil-favoritos-claro.jpg" alt="Favoritos: tu ranking propio con tu nota en cada título" width="250" />
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/movil-tu-ano-oscuro.jpg" />
    <img src=".github/readme/movil-tu-ano-claro.jpg" alt="Tu año: películas, series, episodios y horas vistas" width="250" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/escritorio-pelicula-oscuro.jpg" />
    <img src=".github/readme/escritorio-pelicula-claro.jpg" alt="Escritorio: ficha de película con su hero, el logo del título y la barra de acciones" width="860" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/escritorio-actividad-oscuro.jpg" />
    <img src=".github/readme/escritorio-actividad-claro.jpg" alt="Escritorio: Actividad, un mes de todo lo que hiciste en su orden, con tu racha, el calendario del mes y el tiempo en pantalla" width="860" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/escritorio-catalogo-oscuro.jpg" />
    <img src=".github/readme/escritorio-catalogo-claro.jpg" alt="Escritorio: el catálogo, con «Nuevo en streaming» marcando lo que está en tus plataformas" width="860" />
  </picture>
</p>

<details>
<summary><b>Más pantallas</b></summary>
<br />
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/escritorio-calendario-oscuro.jpg" />
    <img src=".github/readme/escritorio-calendario-claro.jpg" alt="Calendario de estrenos: películas y episodios de las series que sigues" width="860" />
  </picture>
  <br /><br />
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/escritorio-importar-oscuro.jpg" />
    <img src=".github/readme/escritorio-importar-claro.jpg" alt="Importar desde IMDb, Letterboxd o una cuenta de TMDB, con deshacer" width="860" />
  </picture>
  <br /><br />
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/escritorio-perfil-publico-oscuro.jpg" />
    <img src=".github/readme/escritorio-perfil-publico-claro.jpg" alt="Perfil público: tus cuatro elegidas, tu ranking de series favoritas y lo último que has visto" width="860" />
  </picture>
</p>
</details>

## Qué es

YourFavs empezó como una lista de películas favoritas y ha acabado siendo el sitio donde llevo todo
lo que veo: lo que he visto, lo que tengo a medias, lo que quiero ver y lo que me recomiendan mis
amigos. Sabe qué episodio te toca de cada serie, dónde se puede ver cada título en tu país, qué se
estrena este mes, y te deja quedar con un amigo para ver una peli desde el propio chat. Es una web
renderizada en el servidor que se instala como una app. Está en español; es la que uso a diario.

## Funciones

- 📺 **Episodio a episodio.** Marcas episodios desde la ficha de la serie, desde la ficha de cada
  episodio o desde «Estás viendo» en la portada, que siempre enseña el siguiente, con deshacer.
  Progreso por temporada y por serie, una tira de episodios coloreada por su nota (con seis paletas
  a elegir en Ajustes), finales y parones señalados, y un modo sin spoilers que oculta fotogramas y
  sinopsis de lo que no has visto.
- 🗂️ **Listas con sentido.** Favoritos (con tu propio ranking), Me gusta, Vistas, Pendientes, Ver
  pronto y Siguiendo, como niveles que nunca se contradicen, y además tus colecciones propias.
  Notas del 0,5 al 10, opiniones y un diario con cada vez que vuelves a ver algo.
- ✨ **Qué ver.** Un motor «Para ti» basado en tus notas, tus listas y tus géneros, con variedad y
  rotación diaria; filas curadas en el catálogo («Nuevo en streaming» marca lo que está en tus
  plataformas, «Hecho en España», «De Latinoamérica», joyas escondidas…), filtros avanzados y una
  ruleta «No sé qué ver» para las noches de indecisión.
- 🌍 **Dónde verlo.** Disponibilidad en plataformas por país y por temporada, tus plataformas
  primero, y la fecha de estreno en tu país junto a la mundial.
- 📅 **Calendario.** Estrenos y episodios de las series que sigues, por mes o en lista, y un feed
  `.ics` privado para suscribirte desde Google Calendar o el iPhone.
- 👥 **Con amigos.** Amigos y seguidos (por separado), perfil público, recomendaciones con
  respuestas rápidas, chats de dos y de grupo con tarjetas de títulos, «¿Qué vemos?» (una tirada
  entre lo que tenéis pendiente) y planes con fecha y quién va. Los avisos se quedan dentro de la
  app.
- 📥 **Trae tu biblioteca.** Importa desde IMDb (CSV), Letterboxd (ZIP: vistas, notas,
  pendientes, diario y listas) o una cuenta de TMDB, con un paso para revisar las coincidencias
  dudosas y deshacer con un clic.
- 🎞️ **Sagas.** Sigue una saga entera: su página enseña lo que has visto y lo que te falta, en orden,
  y te avisa cuando se anuncia o se estrena una película nueva.
- 🕒 **Tu actividad.** Una línea de tiempo de todo lo que haces, en su orden y por meses que se
  encadenan al bajar: lo que viste en tarjetas, los cambios de listas en una línea, el tiempo en
  pantalla de cada día, tu racha (solo cuentan los días en que viste algo), un calendario del mes,
  hitos («Tu episodio 2.100») y filtros que viajan en la URL.
- 📊 **Tu año.** Películas, series, episodios y horas por año, mes a mes, tu día de la semana más
  activo y una vista «de siempre».

## Lo técnico

- **Renderizado y datos en el servidor.** Astro 5 con SSR sobre Cloudflare Workers. El navegador
  no habla nunca con Supabase ni con TMDB: toda lectura y escritura pasa por el servidor con la
  sesión del usuario.
- **La seguridad, en la base de datos.** PostgreSQL en Supabase con Row Level Security en todas
  las tablas, y las reglas importantes (quién puede leer un chat, quién es amigo, qué enseña un
  perfil público) en SQL y cubiertas por **370 tests de pgTAP**. Cada cambio de esquema es una
  migración.
- **Tiempo real sin filtrar contenido.** Los mensajes y avisos llegan por Supabase Realtime en un
  canal por usuario cuyo nombre solo da el servidor. Por el canal solo viajan avisos vacíos («mira
  el chat 42»), nunca contenido; cada cliente se lo pide luego al servidor, así que siguen
  mandando las reglas de la base de datos.
- **TMDB, con cabeza.** Las fichas de película y serie hacían 30-40 llamadas cada una; con
  `append_to_response` ahora hacen 2-5 (medido con un contador de llamadas que solo funciona en
  desarrollo). Los detalles se guardan en Postgres exactamente el tiempo que el CDN de TMDB dice
  que siguen frescos (`Cache-Control: max-age`), nunca más, así que lo que se enseña es siempre lo
  último de TMDB. Las peticiones se autentican con un token Bearer y, si falla, pasan solas a la
  clave de API.
- **Un sistema de diseño, no un tema.** Un rediseño completo en nueve fases sobre tokens
  (tipografía, color, radios, sombras) y componentes compartidos (tarjeta de título, filas,
  cabeceras de sección, chips, cifras), en claro y en oscuro. Cada fase se diseñó en Claude Design,
  se contrastó con un inventario de lo que ya había para no perder ni un dato ni una función y se
  comprobó con una auditoría automática antes y después: las doce páginas más largas pasaron de
  267.405 a 84.354 px de alto en móvil (−68 %), y las clases de color de Tailwind escritas a mano,
  de 2.289 a 988.
- **Un service worker prudente.** Se instala como una app, pero el HTML no se guarda nunca en
  caché, porque cada página lleva la sesión del usuario. Solo se guardan los recursos con hash,
  los iconos y los pósters, cada uno con su estrategia.
- **De Firebase a Supabase.** La app empezó sobre Firestore y se migró a Postgres con un script
  de un solo uso, sin perder datos de nadie.
- **Sobrevivir a los robots.** Un rastreo masivo (cientos de miles de peticiones al día desde miles
  de IP) agotó el plan del alojamiento y tumbó la web. La migré de Netlify a Cloudflare Workers, con
  caché en el borde para quien entra sin sesión, un tope de CPU por petición y reglas que frenan a
  los robots antes de que el servidor trabaje. Lo que llega al servidor bajó alrededor de un 90 %.
- **Enterarse de los fallos sin vigilar a nadie.** Los errores del servidor y del navegador llegan a
  Sentry, también los de una página que se corta a medio enviar. Antes de salir pasan por un filtro
  que quita cookies, correos, IP y claves de las direcciones, y en el navegador Sentry solo se
  descarga si algo falla: quien no tiene errores no paga ni un byte de más.
- **Las fechas, bien.** El servidor va en UTC, pero los días, meses y años se cuentan en la zona
  horaria del usuario: una peli vista a las 00:30 cuenta para el día que toca.
- **Cachés que se vacían solas.** Cada caché que lee tu biblioteca (estadísticas,
  recomendaciones, buscador, actividad) declara de qué depende, y cada escritura avisa de lo que ha
  cambiado: nada se queda desfasado porque a alguien se le olvidara vaciarla, tampoco las copias
  compartidas entre instancias del servidor.

## Cómo trabajo

- **Un plan antes de cada lote.** Cada bloque de trabajo empieza como un plan escrito (el de
  TMDB, la capa social, los mensajes…) con sus pasos, sus decisiones y qué comprobar en cada uno.
  El plan sigue vivo: cada paso apunta su commit y cualquier desviación.
- **Diseño antes que código.** Las pantallas nuevas se diseñan primero con Claude Design, solo con
  los tokens que ya existen. Lo que el diseño no cubre se
  decide y se apunta, no se improvisa.
- **Pasos pequeños y comprobados.** Una rama por lote, un commit por paso, y nada se sube sin
  comprobarlo a la vista: chequeo de tipos y el cambio funcionando en un navegador de verdad, en
  claro y en oscuro, en escritorio y en móvil, comparando antes y después. Los lotes se unen a
  `develop` con `--no-ff` y `main` solo avanza con fast-forward.
- **Herramientas.** Además de las de siempre, uso asistentes de IA (Claude Code y Claude Design)
  para acelerar la implementación y las iteraciones de diseño, siempre dentro de los planes,
  reglas y comprobaciones de arriba.

### En números

| Commits | Páginas | Rutas de API | Migraciones | Tests de base de datos |
| :-----: | :-----: | :----------: | :---------: | :--------------------: |
|   580   |   56    |     119      |     32      |          370           |

## Stack

| Capa      | Tecnología                                                                           |
| --------- | ------------------------------------------------------------------------------------ |
| Front end | Astro 5 (SSR), TypeScript, Tailwind CSS con tokens de diseño, temas claro y oscuro   |
| Back end  | Cloudflare Workers, Workers KV para cachés compartidas, caché en el borde para invitados, protección frente a robots |
| Datos     | Supabase: PostgreSQL con RLS, Auth, Realtime y Storage                                |
| Operación | Despliegue automático al subir a `main`, Sentry para los errores, copia diaria cifrada de la base de datos (GitHub Actions), correo desde el dominio propio con SPF, DKIM y DMARC |
| Contenido | API de TMDB (películas, series, personas; disponibilidad de JustWatch)                |
| App       | PWA con service worker propio, manifest y feed de calendario `.ics` privado          |
| Calidad   | pgTAP, chequeo de tipos de TypeScript, fronteras entre carpetas y ciclos de imports, comprobaciones en Chrome sin interfaz (Puppeteer) |

## Estructura del código

El primer nivel de `src/` dice **dónde corre** el código; dentro de cada uno se repiten **las mismas
carpetas de tema** (`series`, `library`, `social`, `stats`…):

| Carpeta       | Qué hay                                                                                  |
| ------------- | ---------------------------------------------------------------------------------------- |
| `pages/`      | rutas de Astro y endpoints de `api/`                                                      |
| `components/` | vistas `.astro` por tema, más `ui/` (piezas básicas) y `shell/` (en todas las páginas)    |
| `services/`   | solo servidor: Supabase, TMDB y secretos; infraestructura en `db/`, `tmdb/`, `cache/`, `http/` |
| `utils/`      | código puro que comparten servidor y navegador                                            |
| `scripts/`    | código del navegador                                                                      |

Las fronteras entre ellas (por ejemplo, nada de lo que carga el navegador puede importar `services/`)
las comprueba `npm run check:structure`. El detalle y el porqué de cada regla: [`CLAUDE.md`](CLAUDE.md).

---

Más sobre este proyecto y el resto de mi trabajo en mi portfolio: [franbasguil.pages.dev](https://franbasguil.pages.dev/es/proyectos/yourfavs/)

---

<p align="center">
  <sub>Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB. Disponibilidad en plataformas por JustWatch.</sub>
</p>
