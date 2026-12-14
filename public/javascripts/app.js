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
