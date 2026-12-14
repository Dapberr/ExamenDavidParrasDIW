var express = require('express');
var router = express.Router();
var productos = require('../data/jsonStoreSyncCamisetas');
var Auth = require('../middleware/auth');

// Usuario fijo de administrador (sin BD, sin hash), como en el proyecto de clase.
// Va aquí porque no podemos modificar el fichero de datos.
const ADMIN = { user: 'admin', pass: 'admin' };

/**
 * Comprueba si el usuario y la contraseña son los del administrador.
 * @param {string} user - usuario escrito en el formulario
 * @param {string} pass - contraseña escrita en el formulario
 * @returns {boolean} true si coinciden
 */
function validateUser(user, pass) {
  return user === ADMIN.user && pass === ADMIN.pass;
}

// ---------------------------------------------------------------
// Rutas públicas
// ---------------------------------------------------------------

/* GET / — página de inicio: solo las camisetas que están en oferta */
router.get('/', function (req, res, next) {
  // Filtramos con .filter() las que tienen oferta a true
  const ofertas = productos.getAll().filter(camiseta => camiseta.oferta === true);
  res.render('index', { camisetas: ofertas });
});

/* GET /estilos/:estilo — camisetas de un estilo en cuadrícula; si no hay ninguna, error */
router.get('/estilos/:estilo', function (req, res, next) {
  const estilo = req.params.estilo;
  const camisetas = productos.getByEstilo(estilo);
  // Colores únicos (con Set) que existen SOLO en este estilo, para el filtro
  const colores = new Set(camisetas.map(camiseta => camiseta.color));
  if (camisetas.length > 0) {
    res.render('estilo', { camisetas, estilo, colores });
  } else {
    // Código 404 y mensaje claro indicando qué estilo se buscó
    res.status(404);
    res.render('error', { message: `Sorry, the style "${estilo}" does not exist`, error: { status: "404", stack: "" } });
  }
});

/* GET /camisetas/:id — ficha de una camiseta; si no existe, página de error */
router.get('/camisetas/:id', function (req, res, next) {
  const id = req.params.id;
  const camiseta = productos.getById(id);
  if (camiseta) {
    res.render('detalle', { camiseta });
  } else {
    // Código 404 y mensaje claro: esa camiseta no está en el catálogo
    res.status(404);
    res.render('error', { message: "Sorry, we couldn't find that t-shirt", error: { status: "404", stack: "" } });
  }
});

/* GET /sobre-nosotros — página informativa sobre la marca */
router.get('/sobre-nosotros', function (req, res, next) {
  res.render('sobre-nosotros');
});

// ---------------------------------------------------------------
// Login y logout
// ---------------------------------------------------------------

/* GET /login — formulario de inicio de sesión */
router.get('/login', function (req, res, next) {
  res.render('login');
});

/* POST /login — comprueba usuario y contraseña; si son correctos, guarda la sesión */
router.post('/login', function (req, res, next) {
  if (validateUser(req.body.user, req.body.pass)) {
    req.session.logged = true;
    req.session.user = { name: req.body.user, role: "admin" };
    res.redirect('/admin');
  } else {
    res.render('login', { errores: ['Wrong username or password'] });
  }
});

/* GET /logout — cierra la sesión y vuelve al inicio */
router.get('/logout', function (req, res, next) {
  req.session.destroy(function () {
    res.redirect('/');
  });
});

// ---------------------------------------------------------------
// Rutas de administración (protegidas con Auth)
// ---------------------------------------------------------------

/* GET /admin — panel de administración (solo con sesión iniciada) */
router.get('/admin', Auth, function (req, res, next) {
  const camisetas = productos.getAll();
  res.render('admin', { camisetas });
});

module.exports = router;
