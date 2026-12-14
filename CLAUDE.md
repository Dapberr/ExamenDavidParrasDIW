# Reglas del proyecto (examen de Diseño de Interfaces Web)

Este proyecto es una aplicación web con **Node + Express + EJS** que debe seguir
EXACTAMENTE el estilo, la estructura y las tecnologías del proyecto de clase
"ProyectoVideojuegos" (https://github.com/FRomero999/ProyectoVideojuegos).

**Regla de oro:** no inventes nada que no esté en ese proyecto. Si una petición
se puede resolver con lo que ya se usa en clase, hazlo así aunque exista una forma
"más moderna". Si algo no se puede hacer sin salirse de estas pautas, AVÍSAME antes
de hacerlo y explica qué sería nuevo. El profesor puede preguntar por cualquier
cosa que no se haya visto en clase.

---

## 1. Tecnologías permitidas (y SOLO estas)

- Node.js con **CommonJS** (`require` / `module.exports`). Nada de `import`/`export`.
- **Express 4** generado con `express-generator` (estructura `bin/www` + `app.js`).
- Plantillas **EJS** (`res.render`), con `include` para partials.
- **express-session** para el login (sesión en `req.session`).
- Dependencias que trae el generador: `cookie-parser`, `debug`, `http-errors`, `morgan`.
- Datos en un **fichero JSON** leído/escrito con `fs.readFileSync` / `fs.writeFileSync`.
- HTML5 semántico, CSS3 (variables + CSS anidado), **Vanilla JavaScript** en el cliente.

### PROHIBIDO (no usar nunca salvo que yo lo pida explícitamente)
- Frameworks/librerías front: React, Vue, Angular, jQuery, Bootstrap, Tailwind, Sass.
- Bases de datos u ORMs: MongoDB, Mongoose, MySQL, Sequelize, Prisma, SQLite.
- Librerías extra de Node: nodemon, dotenv, bcrypt, multer, express-validator,
  passport, uuid, axios, cors, helmet, method-override...
- `async`/`await`, Promesas o `fs.promises` en el servidor (todo es síncrono).
- `fetch`/AJAX/API REST en JSON desde el cliente: todo se hace con **formularios
  HTML (GET/POST) y redirecciones**, renderizando en el servidor.
- `express.Router()` en varios ficheros: todas las rutas van en `routes/index.js`.
- Controladores, servicios, clases, MVC "de libro": no existen en el proyecto.
- TypeScript, ES modules, `PUT`/`DELETE` HTTP (el borrado es un `POST`).
- Atributos de evento en el HTML (`onclick=`, `onsubmit=`...).
- `element.style.xxx =` o `className =` desde JS: usar siempre `classList`.

---

## 2. Estructura de carpetas (respetarla tal cual)

```
proyecto/
├── app.js               # Configuración de Express y middlewares globales
├── bin/www              # Arranque del servidor HTTP (puerto 3000) — no tocar
├── package.json         # script "start": "node ./bin/www"
├── routes/index.js      # TODAS las rutas de la aplicación
├── middleware/auth.js   # Middleware Auth para rutas protegidas
├── data/data.js         # Funciones de acceso a datos (lee/escribe el JSON)
├── data/<datos>.json    # Los datos (array de objetos)
├── views/               # Una plantilla .ejs por página
│   ├── index.ejs, detalle.ejs, login.ejs, new.ejs, admin.ejs, error.ejs ...
│   └── partials/        # header.ejs, header-admin.ejs, footer.ejs, listados reutilizables
└── public/
    ├── images/
    ├── javascripts/app.js   # UN único JS de cliente para todas las páginas
    └── stylesheets/
        ├── style.css        # Solo @import de los demás CSS
        ├── vars.css         # Variables en :root
        ├── base.css         # body y layout general
        └── header.css, footer.css, <seccion>.css, form.css, admin.css ...
```

Crear el proyecto desde cero:

```bash
npx express-generator --view=ejs nombre-proyecto
cd nombre-proyecto
npm install
npm install express-session
npm start
```

Después: crear `data/`, `middleware/`, `views/partials/`, borrar `routes/users.js`
(y su `require`/`app.use` en `app.js`) y quitar `jade`/`pug` si aparece.

---

## 3. Estilo de código del servidor

- `var` en `app.js` y `routes/index.js` (como los genera express-generator);
  `const`/`let` dentro de las funciones y en `data/data.js`.
- Handlers de ruta con `function (req, res, next) { ... }` (no arrow functions).
- Nombres de funciones de datos en inglés tipo `getGames`, `getGameById`,
  `saveGame`, `deleteGameById`, `getCategories`, `getGamesByCategory`.
  Variables y comentarios en **español** (`juego`, `errores`, `categoria`...).
- **Comentarios en español** encima de cada ruta y de cada función
  (JSDoc `/** ... @param ... @returns */` en `data.js`; bloque `/* GET /ruta ... */` en rutas).
- El texto visible de la web (contenido) en **inglés** y realista.
- Imágenes de ejemplo desde `https://picsum.photos/seed/<id>/400/500`.

### 3.1 app.js (lo que se añade al generado)

```js
var session = require('express-session');
var data = require('./data/data');
// ...
app.use(session({
  secret: 'clave-secreta',
  resave: false,
  saveUninitialized: false
}));

// Expone la sesión y datos comunes a TODAS las plantillas
app.use(function (req, res, next) {
  res.locals.session = req.session;
  res.locals.categories = data.getCategories();
  next();
});

app.use(express.static(path.join(__dirname, 'public')));
app.use('/', indexRouter);
// ... 404 con createError(404) y manejador de errores que renderiza 'error'
```

### 3.2 data/data.js (patrón)

```js
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname);

// Usuario fijo de administrador (sin BD, sin hash)
const ADMIN = { user: 'admin', pass: 'admin' };

function validateUser(user, pass) {
  return user === ADMIN.user && pass === ADMIN.pass;
}

function getGames() {
  const raw = fs.readFileSync(path.join(dataDir, 'games.json'), 'utf8');
  return JSON.parse(raw);
}

function getGameById(id) {
  return getGames().find(game => game.id === id);
}

function saveGames(games) {
  fs.writeFileSync(path.join(dataDir, 'games.json'), JSON.stringify(games, null, 2) + '\n');
}

function saveGame(datos) {
  const games = getGames();
  const ranking = games.length ? Math.max(...games.map(juego => juego.ranking)) + 1 : 1;
  const juego = {
    id: datos.id,
    ranking,
    categoria: datos.categoria,
    image: datos.image || `https://picsum.photos/seed/${datos.id}/400/500`,
    alt: `Cover art for ${datos.title}`,
    title: datos.title,
    description: datos.description || '',
    metacritic: Number(datos.metacritic)
  };
  games.push(juego);
  saveGames(games);
  return juego;
}

function deleteGameById(id) {
  const games = getGames();
  let gamesAfter = games.filter(game => game.id != id);
  saveGames(gamesAfter);
}

// Categorías únicas con Set
function getCategories() {
  return new Set(getGames().map(game => game.categoria));
}

// Filtros con .filter()
function getTopGames() {
  return getGames().filter(game => game.metacritic > 90);
}

function getGamesByCategory(categoria) {
  return getGames().filter(game => game.categoria.toLowerCase() === categoria.toLowerCase());
}

module.exports = { getGames, saveGame, getGameById, deleteGameById, validateUser,
                   getCategories, getTopGames, getGamesByCategory };
```

- Cada objeto del JSON tiene un `id` tipo slug (`"hollow-knight"`), no numérico autoincremental.
- Métodos de array usados: `find`, `filter`, `map`, `forEach`, `push`, `Math.max(...)`, `new Set()`.

### 3.3 middleware/auth.js

```js
function Auth(req, res, next) {
  if (req.session && req.session.logged === true) {
    return next();
  }
  res.redirect('/login');
}

module.exports = Auth;
```

Uso: `router.get('/admin', Auth, function (req, res, next) { ... });`

### 3.4 routes/index.js (patrones)

```js
var express = require('express');
var router = express.Router();
var data = require('../data/data');
var Auth = require('../middleware/auth');

// ---------------------------------------------------------------
// Rutas públicas
// ---------------------------------------------------------------

/* GET / — listado completo */
router.get('/', function (req, res, next) {
  const games = data.getGames();
  res.render('index', { games });
});

/* GET /categorias/:categoria — filtro por parámetro de ruta */
router.get('/categorias/:categoria', function (req, res, next) {
  const categoria = req.params.categoria;
  const juegos = data.getGamesByCategory(categoria);
  res.render('category', { games: juegos, categoria });
});

/* GET /game/:id — detalle; si no existe, página de error */
router.get('/game/:id', function (req, res, next) {
  const id = req.params.id;
  const game = data.getGameById(id);
  if (game) {
    res.render('game', { game });
  } else {
    res.render('error', { message: "Ese juego no existe", error: { status: "404", stack: "" } });
  }
});

/* GET/POST /login */
router.get('/login', function (req, res, next) {
  res.render('login');
});

router.post('/login', function (req, res, next) {
  if (data.validateUser(req.body.user, req.body.pass)) {
    req.session.logged = true;
    req.session.user = { name: req.body.user, role: "admin" };
    res.redirect('/admin');
  } else {
    res.render('login', { errores: ['User not found'] });
  }
});

/* GET /logout */
router.get('/logout', function (req, res, next) {
  req.session.destroy(function () {
    res.redirect('/');
  });
});

/* GET /games/new — formulario (protegido) */
router.get('/games/new', Auth, function (req, res, next) {
  res.render('new');
});

/* POST /games — validación en servidor con array "errores" */
router.post('/games', Auth, function (req, res, next) {
  const errores = [];
  if (req.body.title.length < 2 || req.body.title.length > 80) {
    errores.push("Title must be >2 and <80");
  }
  if (req.body.metacritic < 0 || req.body.metacritic > 100) {
    errores.push("Metacritic score not valid");
  }
  if (data.getGameById(req.body.id)) {
    errores.push("Id existed, try another");
  }
  if (errores.length > 0) {
    res.render("new", { errores });
    return;
  }
  data.saveGame(req.body);
  res.redirect("/admin");
});

/* GET /admin — panel (protegido) */
router.get('/admin', Auth, function (req, res, next) {
  const games = data.getGames();
  const categories = data.getCategories();
  res.render('admin', { games, categories });
});

/* POST /juegos/borrar — borrado por id oculto en el formulario */
router.post("/juegos/borrar", Auth, function (req, res, next) {
  data.deleteGameById(req.body.id);
  res.redirect("/admin");
});

module.exports = router;
```

Reglas: leer datos con `req.params` (ruta), `req.body` (formularios POST) y, si hace
falta, `req.query` (GET con `?`). Tras un POST correcto → `res.redirect`. Con
errores → volver a `res.render` del mismo formulario pasando `{ errores }`.

---

## 4. Plantillas EJS

Cada página es un documento HTML completo con este esqueleto:

```html
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Página · Nombre del sitio</title>
  <link rel="stylesheet" href="/stylesheets/style.css">
</head>

<body>

  <!-- Cabecera común -->
  <%- include("partials/header") %>

  <!-- Contenido principal -->
  <main class="principal">
    <%- include("partials/ranking", { titulo: "Top Games" }) %>
  </main>

  <!-- Pie común -->
  <%- include("partials/footer") %>

  <script src="/javascripts/app.js"></script>
</body>

</html>
```

- `<%= %>` para imprimir texto (escapado); `<%- %>` solo para `include` o HTML de confianza.
- Bucles: `<% games.forEach(g => { %> ... <% }) %>`.
- Condicionales: `<% if (session && session.logged) { %> ... <% } else { %> ... <% } %>`.
- Parámetros opcionales en un partial: `<%= typeof titulo !== 'undefined' ? titulo : 'Por defecto' %>`.
- Errores opcionales al principio de la plantilla:
  ```html
  <%
      const listaErrores = (typeof errores !== "undefined" && errores) ? errores : [];
  %>
  ...
  <% if (listaErrores.length > 0) { %>
  <ul class="error-list">
      <% listaErrores.forEach(error => { %>
          <li><%= error %></li>
      <% }) %>
  </ul>
  <% } %>
  ```
- **Comentarios HTML en español** (`<!-- ... -->`) encima de cada bloque.
- Header público con menú generado desde datos (`categories.forEach`) y enlace
  Login/Logout según `session.logged`. Header de admin aparte (`header-admin.ejs`)
  que muestra `Welcome, <%= session.user.name %>`.
- Atributos `data-*` para pasar información al JS (`data-category="<%= g.categoria %>"`).
- Clases condicionales: `class="ranking-item <%= (g.metacritic > 95) ? 'top' : '' %>"`.

### HTML semántico que se usa
`header`, `nav` con `ul/li/a`, `main`, `section`, `article`, `figure` + `figcaption`,
`footer`, `table` con `caption`/`colgroup`/`thead`/`tbody`, `dialog`, `form` con
`label for` + `input id/name`, `select`/`option`, `textarea`, `input type="radio"`,
`input type="hidden"`, `button`.

### Formularios
- `<form action="/ruta" method="POST" class="formulario">`.
- Cada campo en un `<div>` con `<label for="x">` + `<input id="x" name="x">`.
- Los `name` coinciden con las claves del JSON.
- Validación HTML5 en cliente: `required`, `minlength`, `maxlength`, `min`, `max`,
  `step`, `type="number|url|password"`, `placeholder`, `title`.
- Además, validación en servidor con el array `errores` (sección 3.4).
- Borrado: un mini-formulario POST por fila con `<input type="hidden" name="id">`.
- Se puede usar el atributo `form="id_form"` para botones/inputs fuera del `<form>`.

---

## 5. CSS

- `style.css` solo contiene `@import url(vars.css); @import url(base.css); ...`
  y se enlaza ese único fichero en todas las páginas. Un CSS por sección/página.
- **Variables** en `vars.css` dentro de `:root` con nombres en español y snake_case:
  `--color_fondo`, `--color_primer_plano`, `--color_titulos`, `--color_resaltar`,
  `--color_peligro`, `--ancho_pagina`, `--tipo_fuente`, `--radio_tarjeta`.
  Usarlas siempre con `var(--...)`.
- **CSS anidado nativo** (sin Sass): selectores hijos dentro del padre, `&:hover`,
  `&.clase::after`.
- Selectores tipo `elemento.clase` (`header.header`, `section.ranking`, `footer.pie`).
- Clases en español: `principal`, `pie`, `caratula`, `ficha`, `volver`, `alta`,
  `formulario`, `oculto`, `acciones`, `boton-nuevo`, `boton-borrar`...
- Maquetación:
  - **Flexbox** para cabecera, menú de navegación, formularios y alineaciones.
  - **Grid** para el layout general del `body` (`grid-template-areas: "cabecera" "principal" "pie"`
    con `grid-template-rows: auto 1fr auto`), para la rejilla de tarjetas
    (`grid-template-columns: 1fr` → `1fr 1fr 1fr` → 5 columnas) y la ficha de detalle (`1fr 2fr`).
  - Nota: el README del profesor dice "solo flex", pero el código final del repo usa
    grid en esos sitios. Si el enunciado del examen dice "solo flex", usar SOLO flex.
- **Responsive mobile-first** con `@media (min-width: 600px)` y `@media (min-width: 1000px)`.
- Efectos vistos: `transition`, `transform: scale()`, `filter: grayscale()`,
  `box-shadow`, `linear-gradient`, `object-fit: cover`, `position: relative/absolute`,
  `::after` con `content`, `::backdrop` del dialog, `opacity`, `clamp()`, `:has()`,
  `tr:nth-child(even)`, `fit-content`.
- Unidades: `rem` para espacios, `vw/vh`, `%`, `px` puntual.
- Uso exclusivo de escalas de grises en fondos, textos, bordes y botones.
- solo las imagenes tienen que aprtar color.
-Debe verse bien tambien en movil (menos de 700px de ancho).
---

## 6. JavaScript de cliente (`public/javascripts/app.js`)

- Un único fichero, cargado al final del `body` en todas las páginas (sin `defer`, sin módulos).
- Seleccionar con `document.querySelector` / `querySelectorAll` y **optional chaining**
  (`?.addEventListener`) porque el elemento puede no existir en esa página.
- Eventos SIEMPRE con `addEventListener` y arrow functions; nunca atributos `on...`.
- Mostrar/ocultar con `classList.add/remove/toggle` y una clase CSS (`.oculto { display: none; }`).
- Leer datos del HTML con `elemento.dataset.xxx` (atributos `data-xxx`).
- Variables y comentarios en español; comentario de bloque explicando cada funcionalidad.

Patrones vistos en clase:

```js
// Confirmar antes de enviar un formulario
document.querySelector("#admin-table")?.addEventListener("submit", (ev) => {
    const confirmacion = confirm("Desea eliminar?");
    if (!confirmacion) ev.preventDefault();
});

// Filtrar filas con un select + data-category + classList
const filtroCategoria = document.querySelector("#filtro-categoria");
filtroCategoria?.addEventListener("change", () => {
    const categoria = filtroCategoria.value;
    document.querySelectorAll("#admin-table tbody tr").forEach(fila => {
        const visible = !categoria || (fila.dataset.category === categoria);
        if (!visible) {
            fila.classList.add("oculto");
        } else {
            fila.classList.remove("oculto");
        }
    });
});

// Abrir un <dialog> con showModal() y cerrarlo con close()
const dialog = document.querySelector("#dialog-imagen");
document.querySelectorAll("#admin-table .enlace-imagen").forEach(enlace => {
    enlace.addEventListener("click", (ev) => {
        ev.preventDefault();
        const img = enlace.querySelector("img");
        document.querySelector("#imagen-dialog").src = img.dataset.src || img.src;
        document.querySelector("#caption-dialog").textContent = img.alt;
        dialog.showModal();
    });
});
document.querySelector("#cerrar-dialog")?.addEventListener("click", () => dialog.close());
```

Otras cosas permitidas en el cliente: `textContent`, `ev.preventDefault()`,
`confirm()`, `console.log`.

---

## 7. Cómo trabajar conmigo durante el examen

1. Antes de escribir código, identifica en qué ficheros de la estructura anterior va
   cada cambio (ruta → `routes/index.js`, datos → `data/data.js`, vista → `views/`,
   estilos → nuevo CSS + `@import` en `style.css`, interacción → `public/javascripts/app.js`).
2. Copia los patrones de este documento; no introduzcas sintaxis ni librerías nuevas.
3. Para una página nueva: función en `data.js` → ruta en `index.js` → plantilla `.ejs`
   con header/footer → CSS propio importado en `style.css` → enlace en el menú.
4. Comenta en español cada ruta, función y bloque de plantilla.
5. Explica brevemente qué hace cada cambio para que yo pueda defenderlo ante el profesor.
6. Si algo que pido NO se puede hacer con lo de este documento, dímelo antes de
   hacerlo y propón la alternativa más cercana a lo visto en clase.
