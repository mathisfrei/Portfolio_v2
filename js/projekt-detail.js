const coverStage = document.querySelector(".project-cover-stage");
const cover = coverStage?.querySelector(".project-cover");
const projectTitle = cover?.querySelector(".project-title");
const projectDescription = cover?.querySelector(".project-description");

if (coverStage && cover) {
    let scheduled = false;
    const updateBlur = () => {
        const travel = Math.max(1, coverStage.offsetHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, -coverStage.getBoundingClientRect().top / travel));
        // Give the blurred image, title and description their own longer scroll phases.
        const blurOpacity = Math.min(1, progress / 0.3);
        cover.style.setProperty("--blur-opacity", String(blurOpacity));
        const showTitle = blurOpacity >= 1 && progress < .52;
        projectTitle?.classList.toggle("is-visible", showTitle);
        projectDescription?.classList.toggle("is-visible", progress >= .52);
        scheduled = false;
    };

    const scheduleBlurUpdate = () => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(updateBlur);
    };

    window.addEventListener("scroll", scheduleBlurUpdate, { passive: true });
    window.addEventListener("resize", scheduleBlurUpdate);
    updateBlur();
}
