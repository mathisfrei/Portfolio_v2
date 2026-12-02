const horizontalRail = document.querySelector(".horizontal-entwurf");
const projectCards = Array.from(horizontalRail.querySelectorAll(".entwurf-link"));
let activeIndex = 0;
let wheelDistance = 0;
let wheelResetTimer;

function shortestOffset(index) {
    const count = projectCards.length;
    let offset = (index - activeIndex + count) % count;
    if (offset > count / 2) offset -= count;
    return offset;
}

function arrangeCards() {
    const isMobile = window.innerWidth <= 700;
    const cardWidth = isMobile
        ? window.innerWidth * .46
        : Math.min(340, Math.max(200, horizontalRail.clientWidth * .20));
    const radiusX = isMobile
        ? Math.min(window.innerWidth * .36, (window.innerWidth - cardWidth) / 2)
        : Math.min(horizontalRail.clientWidth * .36, (horizontalRail.clientWidth - cardWidth) / 2);
    const radiusY = isMobile
        ? Math.min(window.innerHeight * .16, (window.innerHeight - cardWidth / 1.5) / 2)
        : Math.min(window.innerHeight * .23, (window.innerHeight - cardWidth / 1.5) / 2);

    projectCards.forEach((card, index) => {
        const offset = shortestOffset(index);
        const angle = -offset * (Math.PI * 2 / projectCards.length) + Math.PI / 2;
        const depth = Math.sin(angle);
        const scale = .84 + ((depth + 1) / 2) * .26;
        const x = Math.cos(angle) * radiusX;
        const y = Math.sin(angle) * radiusY;

        card.style.setProperty("--x", `${x}px`);
        card.style.setProperty("--y", `${y}px`);
        card.style.setProperty("--z", `${depth * 65}px`);
        card.style.setProperty("--size", String(scale));
        card.style.setProperty("--opacity", String(.72 + ((depth + 1) / 2) * .28));
        card.style.setProperty("--brightness", String(.82 + ((depth + 1) / 2) * .18));
        card.style.setProperty("--depth", String(20 + Math.round((depth + 1) * 10)));
        card.setAttribute("aria-current", offset === 0 ? "true" : "false");
    });
}

function showProject(index) {
    activeIndex = (index + projectCards.length) % projectCards.length;
    arrangeCards();
}

horizontalRail.addEventListener("wheel", (event) => {
    if (event.ctrlKey) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;

    event.preventDefault();
    wheelDistance += delta;
    window.clearTimeout(wheelResetTimer);

    const steps = Math.trunc(wheelDistance / 55);
    if (steps !== 0) {
        showProject(activeIndex + steps);
        wheelDistance -= steps * 55;
    }

    wheelResetTimer = window.setTimeout(() => { wheelDistance = 0; }, 180);
}, { passive: false });

horizontalRail.addEventListener("click", (event) => {
    const card = event.target.closest(".entwurf-link");
    if (!card) return;
    const index = projectCards.indexOf(card);
    if (index !== activeIndex) {
        event.preventDefault();
        showProject(index);
    }
});

window.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.closest?.("a, input, textarea, select, [contenteditable='true']")) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        showProject(activeIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        showProject(activeIndex - 1);
    }
});

window.addEventListener("resize", arrangeCards);
arrangeCards();
requestAnimationFrame(() => document.body.classList.add("entwurf-bereit"));
