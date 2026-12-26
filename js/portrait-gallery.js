(() => {
    const gallery = document.querySelector(".portrait-gallery");
    const track = gallery.querySelector(".portrait-track");
    const portraits = Array.from(track.querySelectorAll(".portrait-image"));
    const titles = Array.from(gallery.querySelectorAll(".portrait-titles button[data-description]"));
    const showAllButton = gallery.querySelector(".portrait-show-all button");
    const desktopLayout = window.matchMedia("(min-width: 761px)");
    const description = gallery.querySelector(".portrait-description");
    const status = gallery.querySelector(".portrait-status");
    let activeIndex = 0;
    let showingAll = false;
    let closingAll = false;

    const descriptions = titles.map((title, index) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = title.dataset.description;
        paragraph.setAttribute("aria-hidden", String(index !== activeIndex));
        return paragraph;
    });
    description.replaceChildren(...descriptions);

    function showPortrait(index) {
        if (showingAll && index !== activeIndex) return;
        const nextIndex = (index + portraits.length) % portraits.length;
        if (nextIndex === activeIndex && !showingAll) return;
        const previous = portraits[activeIndex];
        activeIndex = nextIndex;
        portraits.forEach((portrait) => portrait.classList.remove("is-leaving"));
        if (!showingAll) previous.classList.add("is-leaving");
        showingAll = false;
        closingAll = false;
        gallery.classList.remove("is-showing-all", "is-closing-all");
        showAllButton.setAttribute("aria-pressed", "false");
        portraits.forEach((portrait, position) => {
            portrait.setAttribute("aria-hidden", String(position !== activeIndex));
            portrait.removeAttribute("data-clickable");
            portrait.classList.remove("is-front");
        });
        titles.forEach((title, position) => {
            title.setAttribute("aria-pressed", String(position === activeIndex));
        });
        descriptions.forEach((paragraph, position) => {
            paragraph.setAttribute("aria-hidden", String(position !== activeIndex));
        });
        status.textContent = `Portrait ${activeIndex + 1} of ${portraits.length}`;
    }

    function showAllPortraits() {
        if (!desktopLayout.matches) return;
        if (showingAll) {
            closeAllPortraits();
            return;
        }
        showingAll = true;
        gallery.classList.remove("is-restoring");
        gallery.classList.add("is-showing-all");
        showAllButton.setAttribute("aria-pressed", "true");
        portraits.forEach((portrait, index) => {
            portrait.classList.remove("is-leaving");
            const position = (index - activeIndex + portraits.length) % portraits.length;
            portrait.style.setProperty("--portrait-position", position);
            portrait.classList.toggle("is-front", position === 0);
            portrait.setAttribute("aria-hidden", "false");
            portrait.setAttribute("data-clickable", "");
        });
        titles.forEach((title) => title.setAttribute("aria-pressed", "false"));
        descriptions.forEach((paragraph) => paragraph.setAttribute("aria-hidden", "true"));
        status.textContent = `All ${portraits.length} portraits`;
    }

    async function closeAllPortraits() {
        if (closingAll) return;
        closingAll = true;
        gallery.classList.add("is-closing-all");
        const animations = portraits.flatMap((portrait) =>
            portrait.getAnimations().filter((animation) => animation.animationName === "portrait-spread")
        );
        // Reverse the existing timelines from their current positions, including the stagger.
        animations.forEach((animation) => {
            animation.reverse();
            if (animation.effect.target.classList.contains("is-front")) {
                animation.updatePlaybackRate(-0.5);
            }
        });
        await Promise.allSettled(animations.map((animation) => animation.finished));
        if (!closingAll || !showingAll) return;

        gallery.classList.add("is-restoring");
        showPortrait(activeIndex);
    }

    gallery.querySelector(".portrait-hit-area").addEventListener("click", () => showPortrait(activeIndex + 1));
    titles.forEach((title, index) => title.addEventListener("click", () => showPortrait(index)));
    showAllButton.addEventListener("click", showAllPortraits);
    track.addEventListener("click", () => {
        if (showingAll) closeAllPortraits();
    });
    desktopLayout.addEventListener("change", () => {
        if (!desktopLayout.matches && showingAll) showPortrait(activeIndex);
    });

    window.addEventListener("keydown", (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const directions = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
        const direction = directions[event.key];
        if (!direction) return;

        const focusedInside = gallery.contains(event.target);
        if (!focusedInside && event.target.closest?.("a, button, input, textarea, select, [contenteditable='true']")) return;

        const bounds = gallery.getBoundingClientRect();
        const visibleHeight = Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0);
        if (visibleHeight <= 0 || (!focusedInside && visibleHeight < Math.min(bounds.height, window.innerHeight) * 0.5)) return;

        event.preventDefault();
        event.stopPropagation();
        if (!showingAll) showPortrait(activeIndex + direction);
    }, true);
})();
