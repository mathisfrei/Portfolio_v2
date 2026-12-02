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
    const width = isMobile
        ? window.innerWidth * .62
        : Math.min(500, Math.max(250, horizontalRail.clientWidth * .30));

    projectCards.forEach((card, index) => {
        const offset = shortestOffset(index);
        const distance = Math.abs(offset);
        const direction = Math.sign(offset);
        const scale = distance === 0 ? 1 : Math.max(.54, .76 - (distance - 1) * .035);
        const stackOffset = distance <= 1 ? 0
            : distance === 2 ? .10
            : .10 + (distance - 2) * .12;
        const requestedX = distance === 0 ? 0 : (
            width * .5 + width * scale * .5 - width * .08 + width * stackOffset
        );
        const sideMargin = Math.max(36, width * .08);
        const maxCenterX = horizontalRail.clientWidth / 2 - sideMargin - width * scale / 2;
        const x = direction * Math.min(requestedX, Math.max(0, maxCenterX));
        const y = distance === 0 ? 0 : 8 + Math.min(distance - 1, 4) * 2;

        card.style.setProperty("--x", `${x}px`);
        card.style.setProperty("--y", `${y}px`);
        card.style.setProperty("--size", String(scale));
        card.style.setProperty("--opacity", String(Math.max(.2, 1 - (distance - 1) * .14)));
        card.style.setProperty("--brightness", String(Math.max(.62, 1 - distance * .075)));
        card.style.setProperty("--depth", String(100 - distance));
        card.setAttribute("aria-current", distance === 0 ? "true" : "false");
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
