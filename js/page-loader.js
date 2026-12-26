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

    window.addEventListener("load", () => loader.remove(), { once: true });

    document.addEventListener("DOMContentLoaded", async () => {
        // Show the page once its visible cover is ready; galleries load on demand.
        const images = Array.from(document.querySelectorAll(
            ".entwurf-link[aria-hidden='false'] img, img.project-cover-image"
        ));
        const coverVideo = document.querySelector("video.project-cover-image[poster]");
        if (coverVideo && coverVideo.readyState < 2) {
            const poster = new Image();
            poster.src = coverVideo.poster;
            images.push(poster);
        }
        await Promise.all(images.map(imageReady));
        loader.remove();
    }, { once: true });
})();
