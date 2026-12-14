// JS de cliente común a todas las páginas

// Filtro por color: oculta las tarjetas cuyo data-color no coincide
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

// Galería: la miniatura pulsada pasa a ser la imagen principal
const imagenPrincipal = document.querySelector("#imagen-principal");
document.querySelectorAll(".miniaturas .miniatura").forEach(miniatura => {
    miniatura.addEventListener("click", () => {
        const img = miniatura.querySelector("img");
        imagenPrincipal.src = miniatura.dataset.src;
        imagenPrincipal.alt = img.alt;

        document.querySelectorAll(".miniaturas .miniatura").forEach(otra => {
            otra.classList.remove("activa");
        });
        miniatura.classList.add("activa");
    });
});

// Confirmar antes de cerrar sesión
document.querySelectorAll(".cerrar-sesion").forEach(enlace => {
    enlace.addEventListener("click", (ev) => {
        const confirmacion = confirm("¿Quieres cerrar sesión?");
        if (!confirmacion) ev.preventDefault();
    });
});

// Confirmar antes de eliminar una camiseta
document.querySelectorAll(".form-borrar").forEach(formulario => {
    formulario.addEventListener("submit", (ev) => {
        const confirmacion = confirm("¿Quieres eliminar esta camiseta?");
        if (!confirmacion) ev.preventDefault();
    });
});
