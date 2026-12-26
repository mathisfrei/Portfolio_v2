(() => {
    const scrollingElement = document.scrollingElement;
    const isAboutPage = document.body.classList.contains("about-page");
    const clickLimit = isAboutPage ? 1 : 3;
    const projectWork = document.querySelector(".project-work");
    const desktopLayout = window.matchMedia("(min-width: 761px)");
    let clicks = 0;
    let dismissed = false;
    let automaticScroll = false;
    let returningToTop = false;
    let automaticScrollTimer;
    let previousScrollTop = Math.max(0, scrollingElement.scrollTop);
    let returnTimer;
    let bounceTimer;
    function createArrow(direction, label) {
        const button = document.createElement("button");
        button.className = "scroll-arrow";
        button.type = "button";
        const glyph = document.createElement("span");
        glyph.className = "scroll-arrow-glyph";
        glyph.textContent = direction;
        button.append(glyph);
        button.setAttribute("aria-label", label);
        document.body.append(button);
        return button;
    }

    const arrow = createArrow("↓", "Scroll down");
    const topArrow = isAboutPage ? null : createArrow("↑", "Back to top");
    if (topArrow) {
        topArrow.classList.add("scroll-arrow-top");
        topArrow.inert = true;
    }

    function updateArrow() {
        const maxScroll = scrollingElement.scrollHeight - scrollingElement.clientHeight;
        const atBottom = maxScroll > 1 && maxScroll - scrollingElement.scrollTop <= 1;
        const showTop = atBottom && !returningToTop;
        if (topArrow) {
            topArrow.classList.toggle("is-visible", showTop);
            topArrow.inert = !showTop;
        }
        if (dismissed) return;
        arrow.hidden = clicks >= clickLimit || scrollingElement.scrollHeight - scrollingElement.clientHeight - scrollingElement.scrollTop <= 1;
    }

    function keepAutomaticScrollActive() {
        automaticScroll = true;
        window.clearTimeout(automaticScrollTimer);
        automaticScrollTimer = window.setTimeout(() => {
            automaticScroll = false;
            if (returningToTop) {
                returningToTop = false;
                if (scrollingElement.scrollTop <= 1) scheduleReturn();
                updateArrow();
            }
        }, 300);
    }

    function scheduleBounce() {
        window.clearTimeout(bounceTimer);
        arrow.classList.remove("is-bouncing");
        topArrow?.classList.remove("is-bouncing");
        bounceTimer = window.setTimeout(() => {
            if (topArrow?.classList.contains("is-visible")) topArrow.classList.add("is-bouncing");
            else if (!dismissed && !arrow.hidden) arrow.classList.add("is-bouncing");
        }, 3000);
    }

    arrow.addEventListener("click", () => {
        scheduleBounce();
        window.clearTimeout(returnTimer);
        clicks += 1;
        const maxScroll = scrollingElement.scrollHeight - scrollingElement.clientHeight;
        let scrollTarget = Math.min(maxScroll, scrollingElement.scrollTop + scrollingElement.clientHeight);
        if (projectWork && desktopLayout.matches) {
            // Target the actual project panel, even if the previous smooth scroll is still running.
            const galleryTop = scrollingElement.scrollTop + projectWork.getBoundingClientRect().top;
            scrollTarget = Math.min(maxScroll, Math.max(scrollingElement.scrollTop, galleryTop * clicks / clickLimit));
        }
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        keepAutomaticScrollActive();
        window.scrollTo({ top: scrollTarget, behavior: reducedMotion ? "auto" : "smooth" });
        updateArrow();
    });

    topArrow?.addEventListener("click", () => {
        window.clearTimeout(returnTimer);
        returningToTop = true;
        dismissArrow();
        scheduleBounce();
        keepAutomaticScrollActive();
        updateArrow();
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });

    function dismissArrow() {
        if (dismissed) return;
        dismissed = true;
        arrow.inert = true;
        arrow.classList.add("is-dismissing");
    }

    function returnArrow() {
        if (scrollingElement.scrollTop > 1 || automaticScroll) return;
        clicks = 0;
        dismissed = false;
        arrow.inert = false;
        updateArrow();
        // Establish the off-screen position before starting the entrance transition.
        void arrow.offsetWidth;
        arrow.classList.remove("is-dismissing");
    }

    function scheduleReturn() {
        window.clearTimeout(returnTimer);
        returnTimer = window.setTimeout(returnArrow, 1000);
    }

    function manualScrollInput() {
        scheduleBounce();
        window.clearTimeout(returnTimer);
        window.clearTimeout(automaticScrollTimer);
        automaticScroll = false;
        returningToTop = false;
        dismissArrow();
        if (scrollingElement.scrollTop <= 1) scheduleReturn();
    }

    window.addEventListener("scroll", () => {
        const scrollTop = Math.max(0, scrollingElement.scrollTop);
        const direction = Math.sign(scrollTop - previousScrollTop);
        previousScrollTop = scrollTop;
        // Safari can report repeated or negative scroll positions while bouncing at the top.
        if (scrollTop <= 1 && (dismissed || arrow.hidden) && !automaticScroll) {
            scheduleBounce();
            dismissArrow();
            scheduleReturn();
            updateArrow();
            return;
        }
        if (direction === 0) return;
        scheduleBounce();
        window.clearTimeout(returnTimer);

        if (!automaticScroll) {
            dismissArrow();
        } else {
            keepAutomaticScrollActive();
        }
        updateArrow();
    }, { passive: true });
    window.addEventListener("wheel", (event) => {
        if (!event.ctrlKey && event.deltaY) manualScrollInput();
    }, { passive: true });
    window.addEventListener("touchmove", (event) => {
        if (!arrow.contains(event.target) && !topArrow?.contains(event.target)) manualScrollInput();
    }, { passive: true });
    window.addEventListener("keydown", (event) => {
        if (event.target === arrow || event.target === topArrow || event.target.closest?.("input, textarea, select, [contenteditable='true']")) return;
        if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) manualScrollInput();
    });
    window.addEventListener("resize", updateArrow);
    window.addEventListener("pageshow", () => {
        if (scrollingElement.scrollTop <= 1 && (dismissed || arrow.hidden)) scheduleReturn();
    });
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
