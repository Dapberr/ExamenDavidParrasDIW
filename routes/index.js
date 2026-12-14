var express = require('express');
var router = express.Router();
var productos = require('../data/jsonStoreSyncCamisetas');
var Auth = require('../middleware/auth');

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
    res.render('error', { message: "That style does not exist", error: { status: "404", stack: "" } });
  }
});

module.exports = router;
