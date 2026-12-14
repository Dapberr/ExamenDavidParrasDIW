var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');
var productos = require('../data/jsonStoreSyncCamisetas');
var Auth = require('../middleware/auth');

/**
 * Lee los usuarios que pueden entrar (data/usuarios.json).
 * @returns {Array} lista de usuarios { user, pass, rol }
 */
function getUsuarios() {
  const raw = fs.readFileSync(path.join(__dirname, '../data/usuarios.json'), 'utf8');
  return JSON.parse(raw);
}

/**
 * Busca un usuario con ese nombre y contraseña.
 * @returns {Object|undefined} el usuario si existe
 */
function validateUser(user, pass) {
  return getUsuarios().find(usuario => usuario.user === user && usuario.pass === pass);
}

// ---------------------------------------------------------------
// Rutas públicas
// ---------------------------------------------------------------

/* GET / — inicio con las camisetas en oferta */
router.get('/', function (req, res, next) {
  const ofertas = productos.getAll().filter(camiseta => camiseta.oferta === true);
  res.render('index', { camisetas: ofertas });
});

/* GET /estilos/:estilo — camisetas de un estilo */
router.get('/estilos/:estilo', function (req, res, next) {
  const estilo = req.params.estilo;
  const camisetas = productos.getByEstilo(estilo);
  // Colores únicos de este estilo para el filtro
  const colores = new Set(camisetas.map(camiseta => camiseta.color));
  if (camisetas.length > 0) {
    res.render('estilo', { camisetas, estilo, colores });
  } else {
    res.status(404);
    res.render('error', { message: `Lo sentimos, el estilo "${estilo}" no existe`, error: { status: "404", stack: "" } });
  }
});

/* GET /camisetas/:id — ficha de una camiseta */
router.get('/camisetas/:id', function (req, res, next) {
  const id = req.params.id;
  const camiseta = productos.getById(id);
  if (camiseta) {
    res.render('detalle', { camiseta });
  } else {
    res.status(404);
    res.render('error', { message: "Lo sentimos, no hemos encontrado esa camiseta", error: { status: "404", stack: "" } });
  }
});

/* GET /sobre-nosotros */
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

/* POST /login — valida y guarda la sesión; si falla, vuelve al formulario con errores */
router.post('/login', function (req, res, next) {
  const errores = [];
  const user = req.body.user || '';
  const pass = req.body.pass || '';

  // Validación en servidor
  if (user.length === 0) {
    errores.push("Introduce tu usuario");
  }
  if (pass.length === 0) {
    errores.push("Introduce tu contraseña");
  }
  const usuario = validateUser(user, pass);
  if (errores.length === 0 && !usuario) {
    errores.push("Usuario o contraseña incorrectos. Inténtalo de nuevo.");
  }

  if (errores.length > 0) {
    res.render('login', { errores, user });
    return;
  }

  req.session.logged = true;
  req.session.user = { name: usuario.user, role: usuario.rol };
  res.redirect('/admin');
});

/* GET /logout — cierra la sesión */
router.get('/logout', function (req, res, next) {
  req.session.destroy(function () {
    res.redirect('/');
  });
});

// ---------------------------------------------------------------
// Administración (protegidas con Auth)
// ---------------------------------------------------------------

/* GET /admin — panel de administración */
router.get('/admin', Auth, function (req, res, next) {
  const camisetas = productos.getAll();
  res.render('admin', { camisetas });
});

/* POST /camisetas/borrar — elimina por el id oculto y vuelve al inicio */
router.post('/camisetas/borrar', Auth, function (req, res, next) {
  const borrada = productos.remove(req.body.id);
  if (borrada) {
    res.redirect('/');
  } else {
    res.status(404);
    res.render('error', { message: "Lo sentimos, no hemos encontrado esa camiseta", error: { status: "404", stack: "" } });
  }
});

module.exports = router;
