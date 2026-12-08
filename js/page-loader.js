(() => {
    const loader = document.createElement("div");
    loader.className = "page-loader";
    loader.setAttribute("role", "progressbar");
    loader.setAttribute("aria-label", "Page loading");
    document.body.prepend(loader);

    function showProgress(percent) {
        loader.textContent = `${percent}%`;
        loader.setAttribute("aria-valuenow", percent);
    }

    showProgress(0);

    document.addEventListener("DOMContentLoaded", () => {
        const media = document.querySelectorAll("img:not([loading='lazy']), video:not([preload='none'])");
        // Reserve one step for the window load event, which also covers other page assets.
        const total = media.length + 1;
        let settled = 0;
        let finished = false;

        function updateProgress() {
            if (finished) return;
            settled += 1;
            showProgress(Math.floor(settled * 100 / total));
        }

        for (const asset of media) {
            const isImage = asset instanceof HTMLImageElement;
            if (isImage ? asset.complete : asset.readyState >= 2 || asset.error) {
                updateProgress();
                continue;
            }

            const readyEvent = isImage ? "load" : "loadeddata";
            function onSettled() {
                asset.removeEventListener(readyEvent, onSettled);
                asset.removeEventListener("error", onSettled);
                updateProgress();
            }

            asset.addEventListener(readyEvent, onSettled);
            asset.addEventListener("error", onSettled);
        }

        window.addEventListener("load", () => {
            finished = true;
            showProgress(100);
            requestAnimationFrame(() => requestAnimationFrame(() => loader.remove()));
        }, { once: true });
    }, { once: true });
})();
