const horizontalRail = document.querySelector(".horizontal-entwurf");
const projectCards = Array.from(horizontalRail.querySelectorAll(".entwurf-link"));
const projectTitle = horizontalRail.querySelector(".projekt-titel");
const projectSemester = horizontalRail.querySelector(".projekt-semester");
const projectCategory = horizontalRail.querySelector(".projekt-category");
const projectCaption = horizontalRail.querySelector(".projekt-caption");
const previousArrow = horizontalRail.querySelector(".carousel-arrow-up");
const nextArrow = horizontalRail.querySelector(".carousel-arrow-down");
const mobileLayout = window.matchMedia("(max-width: 700px)");
let activeIndex = 0;
let wheelDistance = 0;
let wheelResetTimer;
let swipe;
let momentumFrame;
let scrollFrame;
let pendingSteps = 0;
let captionTimer;
let arrowBounceTimer;
let arrowToBounce = nextArrow;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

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

function fitMobileTitle() {
    projectTitle.style.removeProperty("font-size");
    if (!mobileLayout.matches || projectTitle.scrollWidth <= projectTitle.clientWidth) return;

    const fontSize = parseFloat(getComputedStyle(projectTitle).fontSize);
    const availableWidth = projectTitle.clientWidth;
    projectTitle.style.fontSize = `${fontSize * (availableWidth - 1) / projectTitle.scrollWidth}px`;
}

function scheduleArrowBounce() {
    window.clearTimeout(arrowBounceTimer);
    previousArrow.classList.remove("is-bouncing");
    nextArrow.classList.remove("is-bouncing");
    arrowToBounce = nextArrow;
    if (!mobileLayout.matches) return;
    arrowBounceTimer = window.setTimeout(bounceCarouselArrow, 2000);
}

function bounceCarouselArrow() {
    previousArrow.classList.remove("is-bouncing");
    nextArrow.classList.remove("is-bouncing");
    arrowToBounce.classList.add("is-bouncing");
    arrowToBounce = arrowToBounce === nextArrow ? previousArrow : nextArrow;
    arrowBounceTimer = window.setTimeout(bounceCarouselArrow, 2000);
}

function revealCarouselDetails() {
    const activeCard = projectCards[activeIndex];
    projectTitle.textContent = activeCard.dataset.title || `Projekt ${String(activeIndex + 1).padStart(2, "0")}`;
    projectSemester.textContent = activeCard.dataset.semester;
    projectCategory.replaceChildren(...activeCard.dataset.category.split(" | ").map((category) => {
        const label = document.createElement("span");
        label.textContent = category;
        return label;
    }));
    fitMobileTitle();
    projectCaption.classList.add("einblenden");
    previousArrow.inert = false;
    nextArrow.inert = false;
    previousArrow.classList.add("einblenden");
    nextArrow.classList.add("einblenden");
    scheduleArrowBounce();
}

function scheduleCarouselDetails(hideArrows = true) {
    projectCaption.classList.remove("einblenden");
    previousArrow.classList.remove("is-bouncing");
    nextArrow.classList.remove("is-bouncing");
    if (hideArrows) {
        previousArrow.classList.remove("einblenden");
        nextArrow.classList.remove("einblenden");
        previousArrow.inert = true;
        nextArrow.inert = true;
    }
    window.clearTimeout(arrowBounceTimer);
    window.clearTimeout(captionTimer);
    captionTimer = window.setTimeout(revealCarouselDetails, reducedMotion.matches ? 1 : 720);
}

function showProject(index, hideArrows = true) {
    const count = projectCards.length;
    activeIndex = ((index % count) + count) % count;
    horizontalRail.classList.add("entwurf-wechsel");
    arrangeCards();
    scheduleCarouselDetails(hideArrows);
}

function scrollProjects(distance) {
    if (distance && mobileLayout.matches) scheduleCarouselDetails();
    const steps = Math.trunc(distance / 55);
    if (steps) {
        pendingSteps += steps;
        if (!scrollFrame) {
            scrollFrame = requestAnimationFrame(() => {
                scrollFrame = null;
                if (pendingSteps) showProject(activeIndex + pendingSteps);
                pendingSteps = 0;
            });
        }
    }
    return distance - steps * 55;
}

function navigateWithArrow(direction) {
    cancelAnimationFrame(momentumFrame);
    cancelAnimationFrame(scrollFrame);
    scrollFrame = null;
    pendingSteps = 0;
    wheelDistance = 0;
    showProject(activeIndex + direction, false);
}

previousArrow.addEventListener("click", () => navigateWithArrow(-1));
nextArrow.addEventListener("click", () => navigateWithArrow(1));
mobileLayout.addEventListener("change", scheduleArrowBounce);

horizontalRail.addEventListener("wheel", (event) => {
    if (event.ctrlKey) return;
    const delta = !mobileLayout.matches && Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX : event.deltaY;
    if (!delta) return;

    event.preventDefault();
    cancelAnimationFrame(momentumFrame);
    wheelDistance = scrollProjects(wheelDistance + delta);
    window.clearTimeout(wheelResetTimer);
    wheelResetTimer = window.setTimeout(() => { wheelDistance = 0; }, 180);
}, { passive: false });

horizontalRail.addEventListener("touchstart", (event) => {
    cancelAnimationFrame(momentumFrame);
    swipe = null;
    if (!mobileLayout.matches || event.touches.length !== 1) return;

    const touch = event.touches[0];
    swipe = {
        id: touch.identifier,
        startX: touch.clientX,
        startY: touch.clientY,
        lastY: touch.clientY,
        time: event.timeStamp,
        velocity: 0,
        distance: 0,
        moved: false,
        vertical: false,
    };
}, { passive: true });

horizontalRail.addEventListener("touchmove", (event) => {
    if (!swipe || event.touches.length !== 1) return;
    const touch = event.touches[0];
    if (touch.identifier !== swipe.id) return;

    if (!swipe.vertical) {
        const x = Math.abs(touch.clientX - swipe.startX);
        const y = Math.abs(touch.clientY - swipe.startY);
        if (y < 8 || y <= x) return;
        swipe.vertical = true;
    }

    if (event.cancelable) event.preventDefault();
    const delta = swipe.lastY - touch.clientY;
    const elapsed = Math.max(8, event.timeStamp - swipe.time);
    swipe.velocity = delta / elapsed;
    swipe.lastY = touch.clientY;
    swipe.time = event.timeStamp;

    const distance = swipe.distance + delta;
    swipe.distance = scrollProjects(distance);
    swipe.moved ||= swipe.distance !== distance;
}, { passive: false });

horizontalRail.addEventListener("touchcancel", () => { swipe = null; });

horizontalRail.addEventListener("touchend", (event) => {
    const gesture = swipe;
    swipe = null;
    if (!gesture?.vertical || event.touches.length) return;
    if (event.cancelable) event.preventDefault();

    let { distance, velocity } = gesture;
    if (!gesture.moved && Math.abs(distance) >= 30) {
        showProject(activeIndex + Math.sign(distance));
        distance = 0;
    }
    if (event.timeStamp - gesture.time > 90 || Math.abs(velocity) < .45) return;

    velocity = Math.max(-3.5, Math.min(3.5, velocity));
    let previousFrame = performance.now();
    function coast(now) {
        if (!mobileLayout.matches) return;
        const elapsed = Math.max(0, Math.min(32, now - previousFrame));
        previousFrame = now;
        distance = scrollProjects(distance + velocity * elapsed);
        velocity *= Math.exp(-elapsed / 170);
        if (Math.abs(velocity) >= .08) momentumFrame = requestAnimationFrame(coast);
    }
    momentumFrame = requestAnimationFrame(coast);
}, { passive: false });

window.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.closest?.("a, input, textarea, select, [contenteditable='true']")) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        showProject(activeIndex + 1, false);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        showProject(activeIndex - 1, false);
    }
});

window.addEventListener("resize", arrangeCards);
window.addEventListener("resize", fitMobileTitle);
arrangeCards();
fitMobileTitle();
document.fonts?.ready.then(fitMobileTitle);
requestAnimationFrame(() => {
    document.body.classList.add("entwurf-bereit");
    revealCarouselDetails();
});
