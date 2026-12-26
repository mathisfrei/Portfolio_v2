if (window.matchMedia("(pointer: fine)").matches) {
    const cursorDot = document.createElement("div");
    cursorDot.className = "custom-cursor";
    cursorDot.setAttribute("aria-hidden", "true");
    document.body.append(cursorDot);

    function updateCursorShape(target) {
        const direction = target.closest?.("[data-portrait-direction]")?.dataset.portraitDirection;
        const glyph = direction === "left" ? "←" : direction === "right" ? "→" : "";
        cursorDot.classList.toggle("is-portrait-arrow", Boolean(glyph));
        if (cursorDot.textContent !== glyph) cursorDot.textContent = glyph;
    }

    document.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        cursorDot.style.left = `${event.clientX}px`;
        cursorDot.style.top = `${event.clientY}px`;
        cursorDot.classList.add("is-visible");
        updateCursorShape(event.target);
        cursorDot.classList.toggle("is-hovering", Boolean(
            event.target.closest?.("a, button, [role='button'], [role='link'], input, select, textarea, summary, [data-clickable]")
        ));
    });

    document.addEventListener("pointerover", (event) => {
        if (event.pointerType !== "touch") updateCursorShape(event.target);
    });

    document.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "touch" && event.button === 0) {
            cursorDot.classList.add("is-pressed");
        }
    });

    window.addEventListener("pointerup", () => cursorDot.classList.remove("is-pressed"));
    window.addEventListener("pointercancel", () => cursorDot.classList.remove("is-pressed"));
    document.addEventListener("pointerleave", () => {
        cursorDot.classList.remove("is-visible", "is-hovering", "is-portrait-arrow");
        cursorDot.textContent = "";
    });
    document.addEventListener("pointerenter", () => cursorDot.classList.add("is-visible"));
    window.addEventListener("blur", () => cursorDot.classList.remove("is-visible", "is-hovering", "is-pressed"));
}
