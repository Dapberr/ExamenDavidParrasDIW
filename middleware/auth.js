// Deja pasar solo si hay sesión iniciada; si no, redirige al login
function Auth(req, res, next) {
  if (req.session && req.session.logged === true) {
    return next();
  }
  res.redirect('/login');
}

module.exports = Auth;
