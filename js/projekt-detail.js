const coverStage = document.querySelector(".project-cover-stage");
const cover = coverStage?.querySelector(".project-cover");
const projectHeading = cover?.querySelector(".project-heading");
const projectDescription = cover?.querySelector(".project-description");
const projectWork = document.querySelector(".project-work");
const coverVideo = cover?.querySelector("video");

const galleryVideos = document.querySelectorAll("video[data-src]");

function playVideo(video) {
    if (!video.src) video.src = video.dataset.src;
    video.play().catch(() => {});
}

if ("IntersectionObserver" in window) {
    const videoObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) playVideo(entry.target);
            else entry.target.pause();
        }
    }, { rootMargin: "300px 0px" });
    galleryVideos.forEach((video) => videoObserver.observe(video));
} else {
    galleryVideos.forEach(playVideo);
}

if (coverStage && cover) {
    let scheduled = false;
    let covered = false;
    let previousBlurOpacity = -1;
    const updateBlur = () => {
        const stageBounds = coverStage.getBoundingClientRect();
        const panelTop = projectWork?.getBoundingClientRect().top ?? stageBounds.bottom;
        const isCovered = panelTop <= 0;
        if (covered !== isCovered) {
            covered = isCovered;
            cover.classList.toggle("is-covered", covered);
            if (coverVideo) {
                if (covered) coverVideo.pause();
                else coverVideo.play().catch(() => {});
            }
        }

        const progress = Math.min(1, Math.max(0, -stageBounds.top / Math.max(1, stageBounds.height)));
        // Give the blurred image, title and description their own longer scroll phases.
        const blurOpacity = Math.min(1, progress / 0.3);
        if (blurOpacity !== previousBlurOpacity) {
            cover.style.setProperty("--blur-opacity", String(blurOpacity));
            previousBlurOpacity = blurOpacity;
        }
        const showTitle = blurOpacity >= 1 && progress < .52;
        projectHeading?.classList.toggle("is-visible", showTitle);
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
    window.addEventListener("pageshow", scheduleBlurUpdate);
    updateBlur();
}
