if (window.matchMedia("(pointer: fine)").matches) {
    const cursorDot = document.createElement("div");
    cursorDot.className = "custom-cursor";
    cursorDot.setAttribute("aria-hidden", "true");
    document.body.append(cursorDot);

    document.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        cursorDot.style.left = `${event.clientX}px`;
        cursorDot.style.top = `${event.clientY}px`;
        cursorDot.classList.add("is-visible");
        cursorDot.classList.toggle("is-hovering", Boolean(
            event.target.closest?.("a, button, [role='button'], [role='link'], input, select, textarea, summary, [data-clickable]")
        ));
    });

    document.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "touch" && event.button === 0) {
            cursorDot.classList.add("is-pressed");
        }
    });

    window.addEventListener("pointerup", () => cursorDot.classList.remove("is-pressed"));
    window.addEventListener("pointercancel", () => cursorDot.classList.remove("is-pressed"));
    document.addEventListener("pointerleave", () => cursorDot.classList.remove("is-visible", "is-hovering"));
    document.addEventListener("pointerenter", () => cursorDot.classList.add("is-visible"));
    window.addEventListener("blur", () => cursorDot.classList.remove("is-visible", "is-hovering", "is-pressed"));
}
