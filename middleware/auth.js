/**
 * Middleware de autenticación: deja pasar solo si hay sesión iniciada.
 * Si no, redirige al formulario de login.
 */
function Auth(req, res, next) {
  if (req.session && req.session.logged === true) {
    return next();
  }
  res.redirect('/login');
}

module.exports = Auth;
