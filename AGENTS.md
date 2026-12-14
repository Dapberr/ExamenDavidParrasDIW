# CamisetasShop
Tienda web de camisetas: ofertas en la portada, listados por estilo con filtro por color,
ficha de cada camiseta y una zona de administración con login para eliminar camisetas.
Es un proyecto educativo para aprender a usar Express, EJS, HTML5, CSS3 y Javascript medio.

## Especificaciones técnicas
- HTML5 
- CSS3
- Vanilla Javascript
- Maquetación con grid (layout general, rejilla de tarjetas y ficha) y flex (cabecera, menú, formularios y botones)
- Responsive mobile-first con `@media (min-width: 600px)` y `@media (min-width: 1000px)`
- Estructura del proyecto original creado con express-generator (`bin/www` + `app.js`)
- Node con CommonJS (`require` / `module.exports`) y Express 4
- Plantillas EJS con partials (`header`, `header-admin`, `footer`, `listado`)
- Sesión con express-session para el login del administrador
- Usuarios que pueden entrar en `data/usuarios.json` (`user`, `pass`, `rol`); para probar: `admin` / `admin`
- Datos en `data/productos.json`, leídos y escritos de forma síncrona con `data/jsonStoreSyncCamisetas.js`
- Todas las rutas en `routes/index.js`; las protegidas usan el middleware `middleware/auth.js`
- Sin fetch ni API: formularios HTML (GET/POST) y redirecciones; el borrado es un POST

## Estructura
- `routes/index.js`: rutas de la tienda, login/logout y administración
- `middleware/auth.js`: deja pasar solo con sesión iniciada
- `data/`: `productos.json` y su fichero de acceso (**no se modifican**) y `usuarios.json` (usuarios del login)
- `views/`: una plantilla `.ejs` por página y `views/partials/` para lo reutilizable
- `public/stylesheets/style.css`: solo `@import` del resto de CSS
- `public/javascripts/app.js`: un único JS de cliente para todas las páginas

## Contenido

Usa contenido realista en español.
Las imágenes usalas desde https://picsum.photos
Diseño solo en escala de grises: el color lo aportan únicamente las imágenes.
Debe verse bien en móvil (menos de 700px de ancho).

## Buenas prácticas

- Código en español (variables, clases CSS y comentarios)
- Usa vanilla Javascript siempre.
- Evita atributos de eventos (`onclick`, ...): usa `addEventListener`
- Usar siempre classList (nada de `element.style`)
- Usar `?.` al seleccionar elementos que pueden no existir en la página
- Usar comentarios breves en plantillas, rutas y funciones
- Usar CSS anidado y variables cuando sea posible.
- Validar los formularios en el servidor con un array `errores`
