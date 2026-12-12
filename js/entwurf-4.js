const horizontalRail = document.querySelector(".horizontal-entwurf");
const backgroundVideo = horizontalRail.querySelector(".entwurf-hintergrund");
backgroundVideo.defaultPlaybackRate = 0.5;
backgroundVideo.playbackRate = 0.5;

const projectCards = Array.from(horizontalRail.querySelectorAll(".entwurf-link"));
const projectTitle = horizontalRail.querySelector(".projekt-titel");
const mobileLayout = window.matchMedia("(max-width: 700px)");
let activeIndex = 0;
let wheelDistance = 0;
let wheelResetTimer;
let touchStart;

function shortestOffset(index) {
    const count = projectCards.length;
    let offset = (index - activeIndex + count) % count;
    if (offset > count / 2) offset -= count;
    return offset;
}

function arrangeCards() {
    const isMobile = mobileLayout.matches;
    const width = isMobile
        ? horizontalRail.clientWidth * .94
        : Math.min(1320, horizontalRail.clientWidth * .67, horizontalRail.clientHeight * .68 * 1.5);
    const focalScale = 1;
    const cardHeight = width / 1.5;
    const titleY = horizontalRail.clientHeight * .5 + cardHeight * (isMobile ? .92 : .5) + (isMobile ? 12 : 22);
    horizontalRail.style.setProperty("--title-y", `${titleY}px`);

    projectCards.forEach((card, index) => {
        const offset = shortestOffset(index);
        const distance = Math.abs(offset);
        const direction = Math.sign(offset);
        const scale = distance === 0 ? focalScale
            : distance === 1 ? (isMobile ? .72 : .54)
            : distance === 2 ? (isMobile ? .58 : .40)
            : .34;
        const sidePosition = distance === 1 ? width * .34
            : distance === 2 ? width * .48
            : width * (.48 + (distance - 2) * .11);
        const x = isMobile || distance === 0 ? 0 : direction * sidePosition;
        const y = isMobile
            ? direction * cardHeight * (distance === 1 ? .45 : .61)
            : distance === 0 ? 0 : (distance === 1 ? 4 : -4) * direction;
        const lift = isMobile ? 0 : Math.min(14, distance * 4);

        card.style.setProperty("--x", `${x}px`);
        card.style.setProperty("--y", `${y}px`);
        card.style.setProperty("--z", `${!isMobile && distance === 0 ? 48 : 0}px`);
        card.style.setProperty("--tilt", "0deg");
        card.style.setProperty("--roll", "0deg");
        card.style.setProperty("--lift", `${lift}px`);
        card.style.setProperty("--size", String(scale));
        card.style.setProperty("--opacity", String(distance <= 2 ? 1 : 0));
        card.style.setProperty("--brightness", String(Math.max(.62, 1 - distance * .075)));
        card.style.setProperty("--depth", String(100 - distance));
        card.style.pointerEvents = distance <= 2 ? "auto" : "none";
        card.inert = distance > 2;
        card.setAttribute("aria-hidden", distance > 2 ? "true" : "false");
        card.setAttribute("aria-current", distance === 0 ? "true" : "false");
    });
}

function showProject(index) {
    activeIndex = (index + projectCards.length) % projectCards.length;
    horizontalRail.classList.add("entwurf-wechsel");
    arrangeCards();
    if (projectTitle) {
        const activeCard = projectCards[activeIndex];
        projectTitle.textContent = activeCard.dataset.title || `Projekt ${String(activeIndex + 1).padStart(2, "0")}`;
        projectTitle.classList.remove("einblenden");
        void projectTitle.offsetWidth;
        projectTitle.classList.add("einblenden");
    }
}

horizontalRail.addEventListener("wheel", (event) => {
    if (event.ctrlKey) return;
    const delta = !mobileLayout.matches && Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX : event.deltaY;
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

horizontalRail.addEventListener("touchstart", (event) => {
    touchStart = mobileLayout.matches && event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });

horizontalRail.addEventListener("touchcancel", () => { touchStart = null; });

horizontalRail.addEventListener("touchend", (event) => {
    if (!touchStart) return;
    const start = touchStart;
    touchStart = null;
    const end = Array.from(event.changedTouches).find((touch) => touch.identifier === start.identifier);
    if (!end || event.touches.length) return;

    const deltaY = start.clientY - end.clientY;
    const deltaX = start.clientX - end.clientX;
    if (Math.abs(deltaY) < 30 || Math.abs(deltaY) <= Math.abs(deltaX)) return;

    if (event.cancelable) event.preventDefault();
    showProject(activeIndex + Math.sign(deltaY));
}, { passive: false });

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
requestAnimationFrame(() => {
    document.body.classList.add("entwurf-bereit");
    projectTitle?.classList.add("einblenden");
});
