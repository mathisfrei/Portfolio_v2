(() => {
    const loader = document.createElement("div");
    loader.className = "page-loader";
    loader.setAttribute("role", "status");
    loader.setAttribute("aria-label", "Page loading");
    document.body.prepend(loader);

    function imageReady(image) {
        if (image.complete) return Promise.resolve();
        return new Promise((resolve) => {
            image.addEventListener("load", resolve, { once: true });
            image.addEventListener("error", resolve, { once: true });
        });
    }

    function videoReady(video) {
        if (video.readyState >= 2 || video.error) return Promise.resolve();
        return new Promise((resolve) => {
            const events = ["loadeddata", "playing", "error"];
            const finish = () => {
                events.forEach((event) => video.removeEventListener(event, finish));
                window.clearTimeout(timeout);
                resolve();
            };
            const timeout = window.setTimeout(finish, 5000);
            events.forEach((event) => video.addEventListener(event, finish));
        });
    }

    document.addEventListener("DOMContentLoaded", async () => {
        // Show the page once its visible cover is ready; galleries load on demand.
        const images = Array.from(document.querySelectorAll(
            ".entwurf-link[aria-hidden='false'] img, img.project-cover-image"
        ));
        const coverVideo = document.querySelector("video.project-cover-image");
        if (!coverVideo) window.addEventListener("load", () => loader.remove(), { once: true });
        const ready = images.map(imageReady);
        if (coverVideo) ready.push(videoReady(coverVideo));
        await Promise.all(ready);
        loader.remove();
    }, { once: true });
})();
