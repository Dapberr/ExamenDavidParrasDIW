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

module.exports = router;
