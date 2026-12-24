(() => {
    const scrollingElement = document.scrollingElement;
    const clickLimit = document.body.classList.contains("about-page") ? 1 : 3;
    let clicks = 0;
    let dismissed = false;
    let automaticScroll = false;
    let automaticScrollTimer;
    let previousScrollTop = Math.max(0, scrollingElement.scrollTop);
    let returnTimer;
    let bounceTimer;
    const arrow = document.createElement("button");
    arrow.className = "scroll-arrow";
    arrow.type = "button";
    const glyph = document.createElement("span");
    glyph.className = "scroll-arrow-glyph";
    glyph.textContent = "↓";
    arrow.append(glyph);
    arrow.setAttribute("aria-label", "Scroll down");
    document.body.append(arrow);

    function updateArrow() {
        if (dismissed) return;
        arrow.hidden = clicks >= clickLimit || scrollingElement.scrollHeight - scrollingElement.clientHeight - scrollingElement.scrollTop <= 1;
    }

    function keepAutomaticScrollActive() {
        automaticScroll = true;
        window.clearTimeout(automaticScrollTimer);
        automaticScrollTimer = window.setTimeout(() => { automaticScroll = false; }, 300);
    }

    function scheduleBounce() {
        window.clearTimeout(bounceTimer);
        arrow.classList.remove("is-bouncing");
        bounceTimer = window.setTimeout(() => {
            if (!dismissed && !arrow.hidden) arrow.classList.add("is-bouncing");
        }, 3000);
    }

    arrow.addEventListener("click", () => {
        scheduleBounce();
        window.clearTimeout(returnTimer);
        clicks += 1;
        const maxScroll = scrollingElement.scrollHeight - scrollingElement.clientHeight;
        const scrollTarget = Math.min(maxScroll, scrollingElement.scrollTop + scrollingElement.clientHeight);
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        keepAutomaticScrollActive();
        window.scrollTo({ top: scrollTarget, behavior: reducedMotion ? "auto" : "smooth" });
        updateArrow();
    });

    function dismissArrow() {
        if (dismissed) return;
        dismissed = true;
        arrow.inert = true;
        arrow.classList.add("is-dismissing");
    }

    function returnArrow() {
        clicks = 0;
        dismissed = false;
        arrow.inert = false;
        updateArrow();
        // Establish the off-screen position before starting the entrance transition.
        void arrow.offsetWidth;
        arrow.classList.remove("is-dismissing");
    }

    function manualScrollInput() {
        scheduleBounce();
        window.clearTimeout(automaticScrollTimer);
        automaticScroll = false;
        dismissArrow();
    }

    window.addEventListener("scroll", () => {
        const scrollTop = Math.max(0, scrollingElement.scrollTop);
        const direction = Math.sign(scrollTop - previousScrollTop);
        previousScrollTop = scrollTop;
        if (direction === 0) return;
        scheduleBounce();
        window.clearTimeout(returnTimer);

        if (!automaticScroll) {
            dismissArrow();
            if (direction < 0) returnTimer = window.setTimeout(returnArrow, 1000);
        } else {
            keepAutomaticScrollActive();
        }
        updateArrow();
    }, { passive: true });
    window.addEventListener("wheel", (event) => {
        if (!event.ctrlKey && event.deltaY) manualScrollInput();
    }, { passive: true });
    window.addEventListener("touchmove", (event) => {
        if (!arrow.contains(event.target)) manualScrollInput();
    }, { passive: true });
    window.addEventListener("keydown", (event) => {
        if (event.target === arrow || event.target.closest?.("input, textarea, select, [contenteditable='true']")) return;
        if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) manualScrollInput();
    });
    window.addEventListener("resize", updateArrow);
    window.addEventListener("load", () => {
        updateArrow();
        scheduleBounce();
    });
    if (window.ResizeObserver) {
        const observer = new ResizeObserver(updateArrow);
        observer.observe(document.body);
    }
    updateArrow();
})();
