const pageBody = document.body;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const transitionDuration = reducedMotion ? 40 : 460;
const gridSequenceDuration = reducedMotion ? 40 : 3000;

try {
    const enteringView = sessionStorage.getItem("portfolio-entering-view");
    if (enteringView === "carousel" && pageBody.classList.contains("portfolio-seite")) {
        pageBody.classList.add("carousel-arriving");
    }
    sessionStorage.removeItem("portfolio-entering-view");
} catch {
    // The page still works if session storage is unavailable.
}

document.querySelectorAll(".seitenwahl a").forEach((link) => {
    link.addEventListener("click", (event) => {
        const destination = new URL(link.href, window.location.href);
        if (destination.pathname === window.location.pathname) return;

        const nextView = destination.pathname.endsWith("grid.html") ? "grid"
            : destination.pathname.endsWith("index.html") ? "carousel"
            : null;
        if (!nextView) return;
        event.preventDefault();

        if (nextView === "grid") {
            if (pageBody.classList.contains("portfolio-seite")) runGridEntrance(link.href);
            else window.location.href = link.href;
            return;
        }

        if (nextView === "carousel" && !pageBody.classList.contains("grid-seite")) {
            window.location.href = link.href;
            return;
        }

        try {
            sessionStorage.setItem("portfolio-entering-view", nextView);
        } catch {
            // Continue with the page change if session storage is unavailable.
        }

        pageBody.classList.add(nextView === "grid" ? "leaving-carousel" : "leaving-grid");
        window.setTimeout(() => { window.location.href = link.href; }, transitionDuration);
    });
});

function runGridEntrance(destination) {
    if (reducedMotion) {
        window.location.href = destination;
        return;
    }

    const overlay = document.createElement("main");
    overlay.className = "projekt-grid grid-transition-overlay";
    overlay.setAttribute("aria-hidden", "true");

    const projectCards = Array.from(document.querySelectorAll(".projektkarte"))
        .filter((card) => card.dataset.loopCopy !== "true");
    projectCards.forEach((card) => {
        const link = document.createElement("a");
        link.className = "grid-link";
        const tile = card.cloneNode(true);
        tile.className = `grid-karte${card.classList.contains("gruen") ? " gruen" : ""}`;
        link.append(tile);
        overlay.append(link);
    });

    for (let index = projectCards.length; index < 12; index += 1) {
        const link = document.createElement("a");
        link.className = "grid-link";
        const tile = document.createElement("div");
        tile.className = "grid-karte gruen";
        link.append(tile);
        overlay.append(link);
    }

    pageBody.append(overlay);
    pageBody.classList.add("grid-transition-running");
    window.setTimeout(() => { window.location.href = destination; }, gridSequenceDuration);
}
