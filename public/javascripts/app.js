/*
 * JavaScript de cliente: un único fichero para todas las páginas.
 * Usar querySelector con ?. porque el elemento puede no existir en esa página.
 */

/*
 * Filtro por color en los listados de cada estilo.
 * Al cambiar el select, oculta (clase "oculto") las tarjetas cuyo
 * data-color no coincide con el color elegido. Vacío = mostrar todas.
 */
const filtroColor = document.querySelector("#filtro-color");
filtroColor?.addEventListener("change", () => {
    const color = filtroColor.value;
    document.querySelectorAll("section.listado article.tarjeta").forEach(tarjeta => {
        const visible = !color || (tarjeta.dataset.color === color);
        if (!visible) {
            tarjeta.classList.add("oculto");
        } else {
            tarjeta.classList.remove("oculto");
        }
    });
});

/*
 * Galería de la ficha: al pulsar una miniatura, la imagen principal
 * pasa a ser esa (sin recargar la página). La URL se lee de data-src
 * y la miniatura pulsada se marca con la clase "activa".
 */
const imagenPrincipal = document.querySelector("#imagen-principal");
document.querySelectorAll(".miniaturas .miniatura").forEach(miniatura => {
    miniatura.addEventListener("click", () => {
        const img = miniatura.querySelector("img");
        imagenPrincipal.src = miniatura.dataset.src;
        imagenPrincipal.alt = img.alt;

        // Quitamos "activa" de todas y se la ponemos solo a la pulsada
        document.querySelectorAll(".miniaturas .miniatura").forEach(otra => {
            otra.classList.remove("activa");
        });
        miniatura.classList.add("activa");
    });
});

/*
 * Confirmar antes de cerrar sesión.
 * Si el usuario pulsa "Cancelar" en el confirm, se anula la navegación
 * del enlace con preventDefault y sigue con la sesión iniciada.
 */
document.querySelectorAll(".cerrar-sesion").forEach(enlace => {
    enlace.addEventListener("click", (ev) => {
        const confirmacion = confirm("Do you want to log out?");
        if (!confirmacion) ev.preventDefault();
    });
});

/*
 * Confirmar antes de eliminar una camiseta (ficha, solo admin).
 * Si se cancela, preventDefault anula el envío del formulario.
 */
document.querySelectorAll(".form-borrar").forEach(formulario => {
    formulario.addEventListener("submit", (ev) => {
        const confirmacion = confirm("Do you want to delete this t-shirt?");
        if (!confirmacion) ev.preventDefault();
    });
});
