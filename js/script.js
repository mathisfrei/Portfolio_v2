const rail = document.querySelector(".projektstapel");
const originalCards = Array.from(rail.querySelectorAll(".projektkarte"));
originalCards.forEach((card, index) => { card.dataset.projectIndex = String(index); });

// Keep two full matching cycles on either side. That lets the visible
// last-to-first transition pass naturally, far from the invisible rebase.
const before = document.createDocumentFragment();
const after = document.createDocumentFragment();
[-2, -1, 1, 2].forEach((cycle) => {
    originalCards.forEach((card) => {
        const copy = card.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        copy.dataset.loopCopy = "true";
        copy.dataset.loopCycle = String(cycle);
        (cycle < 0 ? before : after).append(copy);
    });
});
rail.prepend(before);
rail.append(after);
const cards = Array.from(rail.querySelectorAll(".projektkarte"));
let framePending = false;
let settleFrame = null;
let settleTimer;
let wheelActive = false;
let settleStart = 0;
let settleTarget = 0;
let settleCard = null;
let settleStartTime = null;
let settleDuration = 0;
const transformStates = new WeakMap();

function updateCardTransforms(immediate = false) {
    const center = rail.scrollLeft + rail.clientWidth / 2;
    let needsMoreFrames = false;

    cards.forEach((card) => {
        const distance = (card.offsetLeft + card.offsetWidth / 2 - center) / card.offsetWidth;
        const side = Math.min(1.5, Math.abs(distance));
        const direction = Math.max(-1.5, Math.min(1.5, distance));
        const target = {
            scale: 1 - side * 0.14,
            tilt: -direction * 11,
            roll: direction * 2.5,
            lift: side * 9
        };
        let current = transformStates.get(card);

        if (!current || immediate) {
            current = target;
        } else {
            current = {
                scale: current.scale + (target.scale - current.scale) * 0.24,
                tilt: current.tilt + (target.tilt - current.tilt) * 0.24,
                roll: current.roll + (target.roll - current.roll) * 0.24,
                lift: current.lift + (target.lift - current.lift) * 0.24
            };
            needsMoreFrames ||= Math.abs(target.scale - current.scale) > 0.002
                || Math.abs(target.tilt - current.tilt) > 0.02
                || Math.abs(target.roll - current.roll) > 0.02
                || Math.abs(target.lift - current.lift) > 0.02;
        }

        transformStates.set(card, current);
        card.style.setProperty("--scale", String(current.scale));
        card.style.setProperty("--tilt", `${current.tilt}deg`);
        card.style.setProperty("--roll", `${current.roll}deg`);
        card.style.setProperty("--lift", `${current.lift}px`);
        card.style.zIndex = String(100 - Math.round(side * 20));
    });

    if (needsMoreFrames) {
        requestAnimationFrame(() => updateCardTransforms());
    } else {
        framePending = false;
    }
}

function scheduleTransformUpdate() {
    if (!framePending) {
        requestAnimationFrame(() => updateCardTransforms());
        framePending = true;
    }
}

function centeredScrollLeft(card) {
    // Use layout coordinates: getBoundingClientRect() includes the card's
    // animated scale/rotation and makes the snap target move while settling.
    return Math.max(0, Math.min(
        rail.scrollWidth - rail.clientWidth,
        card.offsetLeft + card.offsetWidth / 2 - rail.clientWidth / 2
    ));
}

function getNearestCard() {
    const center = rail.scrollLeft + rail.clientWidth / 2;
    return cards.reduce((nearest, card) => {
        const distance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
        return distance < nearest.distance ? { card, distance } : nearest;
    }, { card: null, distance: Infinity }).card;
}

function rebaseLoopPosition(force = false) {
    if (!force && !wheelActive && settleFrame === null) return;
    const card = getNearestCard();
    if (Math.abs(Number(card.dataset.loopCycle || 0)) < 2) return;

    const matchingOriginal = originalCards[Number(card.dataset.projectIndex)];
    const shift = matchingOriginal.offsetLeft - card.offsetLeft;
    if (Math.abs(shift) < 1) return;

    cards.forEach((source) => {
        const state = transformStates.get(source);
        if (!state) return;
        const expectedOffset = source.offsetLeft + shift;
        const counterpart = cards.find((candidate) =>
            candidate.dataset.projectIndex === source.dataset.projectIndex
            && Math.abs(candidate.offsetLeft - expectedOffset) < 1
        );
        if (!counterpart) return;
        transformStates.set(counterpart, { ...state });
        ["--scale", "--tilt", "--roll", "--lift"].forEach((property) => {
            counterpart.style.setProperty(property, source.style.getPropertyValue(property));
        });
        counterpart.style.zIndex = source.style.zIndex;
    });

    rail.scrollLeft += shift;
    if (settleFrame !== null) {
        settleStart += shift;
        settleTarget += shift;
        if (settleCard) {
            const expectedOffset = settleCard.offsetLeft + shift;
            const logicalIndex = settleCard.dataset.projectIndex;
            settleCard = cards.find((candidate) =>
                candidate.dataset.projectIndex === logicalIndex
                && Math.abs(candidate.offsetLeft - expectedOffset) < 1
            ) || matchingOriginal;
        }
    }
}

function finishSettle() {
    if (!settleCard) return;
    scheduleTransformUpdate();
    rail.classList.remove("wheel-animating");
    wheelActive = false;
    settleFrame = null;
    settleStartTime = null;
    settleCard = null;
    scheduleTransformUpdate();
}

function animateSettle(time) {
    settleStartTime ??= time;
    const progress = Math.min(1, (time - settleStartTime) / settleDuration);
    const eased = 1 - Math.pow(1 - progress, 3);

    rail.scrollLeft = settleStart + (settleTarget - settleStart) * eased;
    rebaseLoopPosition();
    scheduleTransformUpdate();

    if (progress >= 1) {
        finishSettle();
    } else {
        settleFrame = requestAnimationFrame(animateSettle);
    }
}

function settleWheel() {
    if (!wheelActive) return;

    settleCard = getNearestCard();
    settleStart = rail.scrollLeft;
    settleTarget = centeredScrollLeft(settleCard);
    settleStartTime = null;
    const distance = Math.abs(settleTarget - settleStart);

    if (distance < 1) {
        finishSettle();
        return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finishSettle();
        return;
    }

    settleDuration = Math.max(280, Math.min(560, distance / 520 * 1000));
    settleFrame = requestAnimationFrame(animateSettle);
}

rail.addEventListener("scroll", () => {
    rebaseLoopPosition();
    scheduleTransformUpdate();
}, { passive: true });
rail.addEventListener("scrollend", () => {
    if (!wheelActive && settleFrame === null) rebaseLoopPosition(true);
});
rail.addEventListener("click", (event) => {
    const card = event.target.closest(".projektkarte");
    if (!card) return;
    const page = String(Number(card.dataset.projectIndex) + 1).padStart(2, "0");
    window.location.href = `projekt-${page}.html`;
});
rail.addEventListener("wheel", (event) => {
    if (event.ctrlKey) return;

    const isVertical = Math.abs(event.deltaY) >= Math.abs(event.deltaX);
    const delta = isVertical ? event.deltaY : event.deltaX;
    if (delta === 0) return;

    event.preventDefault();
    if (settleFrame !== null) {
        cancelAnimationFrame(settleFrame);
        settleFrame = null;
        settleStartTime = null;
    }
    window.clearTimeout(settleTimer);

    if (!wheelActive) {
        wheelActive = true;
        rail.classList.add("wheel-animating");
    }

    const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? rail.clientWidth : 1;
    const maxScrollLeft = rail.scrollWidth - rail.clientWidth;
    rail.scrollLeft = Math.max(0, Math.min(maxScrollLeft, rail.scrollLeft + delta * unit));
    rebaseLoopPosition();
    scheduleTransformUpdate();
    settleTimer = window.setTimeout(settleWheel, 100);
}, { passive: false });

window.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.closest?.("input, textarea, select, [contenteditable='true']")) return;

    const direction = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1
        : ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1
        : 0;
    if (!direction) return;

    event.preventDefault();
    window.clearTimeout(settleTimer);
    if (settleFrame !== null) cancelAnimationFrame(settleFrame);
    settleFrame = null;
    settleStartTime = null;
    wheelActive = false;
    rail.classList.remove("wheel-animating");
    rebaseLoopPosition(true);
    const currentIndex = cards.indexOf(getNearestCard());
    const nextIndex = currentIndex + direction;
    if (nextIndex < 0 || nextIndex >= cards.length) return;

    rail.scrollTo({
        left: centeredScrollLeft(cards[nextIndex]),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
});

window.addEventListener("resize", scheduleTransformUpdate);
rail.scrollLeft = centeredScrollLeft(originalCards[0]);
updateCardTransforms();
