const headerLinks = Array.from(document.querySelectorAll(".site-header a"));
if (headerLinks.length) {
    const siteHeader = document.querySelector(".site-header");

    if (document.body.classList.contains("about-page")) {
        function updateAboutHeaderBar() {
            siteHeader?.classList.toggle("about-scrolled", window.scrollY > 0);
        }

        window.addEventListener("scroll", updateAboutHeaderBar, { passive: true });
        updateAboutHeaderBar();
    }

    if (document.body.classList.contains("project-detail-page")) {
        const projectWork = document.querySelector(".project-work");

        function updateProjectHeader() {
            if (!siteHeader || !projectWork) return;
            const headerBottom = siteHeader.getBoundingClientRect().bottom;
            const whiteSurfaceReachedHeader = projectWork.getBoundingClientRect().top <= headerBottom;
            siteHeader.classList.toggle("header-on-white", whiteSurfaceReachedHeader);
        }

        window.addEventListener("scroll", updateProjectHeader, { passive: true });
        window.addEventListener("resize", updateProjectHeader);
        updateProjectHeader();
    } else {

    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = 1;
    sampleCanvas.height = 1;
    const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });

    function getPixelAt(element, x, y) {
        const rect = element.getBoundingClientRect();
        const sourceWidth = element instanceof HTMLVideoElement ? element.videoWidth : element.naturalWidth;
        const sourceHeight = element instanceof HTMLVideoElement ? element.videoHeight : element.naturalHeight;
        if (!sourceWidth || !sourceHeight || !rect.width || !rect.height) return null;

        const scale = Math.max(rect.width / sourceWidth, rect.height / sourceHeight);
        const drawnWidth = sourceWidth * scale;
        const drawnHeight = sourceHeight * scale;
        const sourceX = Math.max(0, Math.min(sourceWidth - 1,
            (x - rect.left - (rect.width - drawnWidth) / 2) / scale));
        const sourceY = Math.max(0, Math.min(sourceHeight - 1,
            (y - rect.top - (rect.height - drawnHeight) / 2) / scale));

        try {
            sampleContext.clearRect(0, 0, 1, 1);
            sampleContext.drawImage(element, sourceX, sourceY, 1, 1, 0, 0, 1, 1);
            return sampleContext.getImageData(0, 0, 1, 1).data;
        } catch {
            return null;
        }
    }

    function getBackgroundLuminance(x, y) {
        const elements = document.elementsFromPoint(x, y);
        for (const element of elements) {
            if (element.closest(".site-header")) continue;
            if (element.matches("img, video")) {
                const pixel = getPixelAt(element, x, y);
                if (pixel) return (pixel[0] * 299 + pixel[1] * 587 + pixel[2] * 114) / 1000;
            }

            const background = getComputedStyle(element).backgroundColor;
            const match = background.match(/rgba?\(([^)]+)\)/);
            if (!match) continue;
            const values = match[1].split(/[ ,/]+/).map(Number);
            if (values.length >= 3 && (values[3] === undefined || values[3] > 0)) {
                return (values[0] * 299 + values[1] * 587 + values[2] * 114) / 1000;
            }
        }

        return 255;
    }

    function updateHeaderContrast() {
        headerLinks.forEach((link) => {
            if (document.body.classList.contains("about-page") && siteHeader.classList.contains("about-scrolled")) {
                link.style.backgroundImage = "none";
                link.style.backgroundClip = "border-box";
                link.style.webkitBackgroundClip = "border-box";
                link.style.color = "#000";
                link.style.webkitTextFillColor = "#000";
                return;
            }

            const rect = link.getBoundingClientRect();
            const columns = 30;
            const rows = 3;

            const luminances = [];
            for (let column = 0; column < columns; column += 1) {
                let totalLuminance = 0;
                for (let row = 0; row < rows; row += 1) {
                    const x = rect.left + rect.width * (column + 0.5) / columns;
                    const y = rect.top + rect.height * (row + 0.5) / rows;
                    totalLuminance += getBackgroundLuminance(x, y);
                }
                luminances.push(totalLuminance / rows);
            }

            const stops = luminances.map((luminance, index) => {
                const gray = Math.round(255 - luminance);
                const position = index / (columns - 1) * 100;
                return `rgb(${gray} ${gray} ${gray}) ${position}%`;
            });
            link.style.backgroundImage = `linear-gradient(to right, ${stops.join(", ")})`;
            link.style.backgroundClip = "text";
            link.style.webkitBackgroundClip = "text";
            link.style.color = "#000";
            link.style.webkitTextFillColor = "transparent";
        });
    }

    let contrastFrame;
    function scheduleHeaderContrast() {
        if (contrastFrame) return;
        contrastFrame = requestAnimationFrame(() => {
            contrastFrame = null;
            updateHeaderContrast();
        });
    }

    window.addEventListener("scroll", scheduleHeaderContrast, { passive: true });
    window.addEventListener("resize", scheduleHeaderContrast);
    document.querySelectorAll(".horizontal-entwurf img, .project-cover video").forEach((media) => {
        media.addEventListener("load", scheduleHeaderContrast);
        media.addEventListener("loadeddata", scheduleHeaderContrast);
        media.addEventListener("timeupdate", scheduleHeaderContrast);
    });
    window.setInterval(scheduleHeaderContrast, 120);
    updateHeaderContrast();
    }
}
