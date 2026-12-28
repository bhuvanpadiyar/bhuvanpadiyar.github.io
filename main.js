const heroImages = [
    "0f4e0784-d913-45b0-b9c1-aef1064b5b52.png",
    "img1.jpg",
    "main1.jpg",
    "main2.jpg",
    "main3.jpg",
    "main4.jpg",
    "main5.jpg",
    "-.png",
    "IMG_2043.JPG",
    "IMG_3781.JPG",
    "Untitled Design (1).jpg",
    "MRJ05430.jpg",
    "RCB LANDSCAPE.jpg",
    "20261219_220407.jpg"
];

const SLIDE_MS = 5000;

function mediaUrl(name) {
    return encodeURIComponent(name).replace(/%2F/g, "/");
}

document.addEventListener("DOMContentLoaded", () => {
    setupMenu();
    setupHero();
    setupGallery();
    setupFilms();
});

function setupMenu() {
    const hamburger = document.querySelector(".hamburger");
    const menu = document.querySelector(".nav-menu") || document.querySelector(".site-nav");
    if (!hamburger || !menu) return;

    function setMenuOpen(isOpen) {
        menu.classList.toggle("active", isOpen);
        hamburger.setAttribute("aria-expanded", String(isOpen));
        hamburger.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    }

    setMenuOpen(false);
    hamburger.addEventListener("click", () => setMenuOpen(!menu.classList.contains("active")));

    menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menu.classList.contains("active")) {
            setMenuOpen(false);
            hamburger.focus();
        }
    });
}

function setupHero() {
    const hero = document.querySelector(".hero");
    if (!hero) return;

    const layerA = document.getElementById("hero-bg-a");
    const layerB = document.getElementById("hero-bg-b");
    const slider = document.querySelector(".indicator-slider");
    const preview = document.getElementById("transition-preview");
    const layers = [layerA, layerB];
    let visibleLayer = 0;
    let current = 0;
    let timer;
    let request = 0;

    heroImages.forEach((src, index) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "preview-item";
        item.setAttribute("aria-label", "Show photograph " + (index + 1));
        const thumb = document.createElement("span");
        thumb.className = "preview-image";
        thumb.style.backgroundImage = `url("${mediaUrl(src)}")`;
        item.appendChild(thumb);
        item.addEventListener("click", () => goTo(index));
        preview.appendChild(item);
    });

    function paint(index) {
        const incoming = layers[visibleLayer ^ 1];
        const outgoing = layers[visibleLayer];
        incoming.style.backgroundImage = `url("${mediaUrl(heroImages[index])}")`;
        incoming.classList.add("is-visible");
        outgoing.classList.remove("is-visible");
        visibleLayer ^= 1;

        updateControls(index);
    }

    function updateControls(index) {
        preview.querySelectorAll(".preview-item").forEach((item, i) => {
            item.classList.toggle("active", i === index);
        });

        if (slider) {
            const span = heroImages.length - 1 || 1;
            slider.style.left = `${(index / span) * 82}%`;
        }
    }

    async function goTo(index) {
        window.clearTimeout(timer);
        const pending = ++request;
        if (index !== current) {
            const image = new Image();
            image.src = mediaUrl(heroImages[index]);
            try {
                await image.decode();
                if (pending !== request) return;
                paint(index);
                current = index;
            } catch {
                // Keep the current photograph visible if an image fails to load.
            }
        }
        if (pending === request) restart(index);
    }

    function restart(index) {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        timer = window.setTimeout(() => goTo((index + 1) % heroImages.length), SLIDE_MS);
    }

    updateControls(current);
    restart(current);
}

function setupGallery() {
    const grid = document.getElementById("gallery");
    if (!grid || !window.GALLERY) return;

    const lightbox = document.getElementById("lightbox");
    const lightboxImage = document.getElementById("lightbox-image");
    const counter = document.getElementById("lightbox-counter");
    let activeGallery = [];
    let currentIndex = 0;
    let opener;

    function open(index) {
        currentIndex = index;
        const artwork = activeGallery[index];
        lightboxImage.src = mediaUrl(artwork.name);
        lightboxImage.alt = artwork.title || "Photograph by Bhuvan Padiyar";
        counter.textContent = `${index + 1} / ${activeGallery.length}`;
        lightbox.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function close() {
        lightbox.classList.remove("active");
        document.body.style.overflow = "";
        opener?.focus();
    }

    function step(direction) {
        open((currentIndex + direction + activeGallery.length) % activeGallery.length);
    }

    function renderGallery(container, artwork, itemClass) {
        artwork.forEach((entry, index) => {
            const tile = document.createElement("button");
            tile.type = "button";
            tile.className = itemClass;
            tile.classList.toggle("is-landscape", Boolean(entry.landscape));
            tile.setAttribute("aria-label", entry.title
                ? `View ${entry.title}`
                : `View photograph ${index + 1} of ${artwork.length}`);

            const img = document.createElement("img");
            img.src = mediaUrl(entry.name);
            img.alt = entry.title || "Photograph by Bhuvan Padiyar";
            img.loading = "lazy";
            tile.appendChild(img);
            container.appendChild(tile);

            tile.addEventListener("click", () => {
                activeGallery = artwork;
                opener = tile;
                open(index);
                document.getElementById("lightbox-close").focus();
            });
        });
    }

    renderGallery(grid, window.GALLERY.map((name) => ({ name })), "gallery-item");
    const designGrid = document.getElementById("design-gallery");
    if (designGrid && window.DESIGN_GALLERY) {
        renderGallery(designGrid, window.DESIGN_GALLERY, "design-item");
    }

    document.getElementById("lightbox-close").addEventListener("click", close);
    document.getElementById("lightbox-next").addEventListener("click", () => step(1));
    document.getElementById("lightbox-prev").addEventListener("click", () => step(-1));
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) close();
    });
    document.addEventListener("keydown", (event) => {
        if (!lightbox.classList.contains("active")) return;
        if (event.key === "Escape") close();
        if (event.key === "ArrowRight") step(1);
        if (event.key === "ArrowLeft") step(-1);
    });
}

function setupFilms() {
    const videos = document.querySelectorAll(".film video");
    if (!videos.length) return;

    const play = (video) => {
        const attempt = video.play();
        if (attempt) attempt.catch(() => {});
    };

    videos.forEach((video) => {
        video.muted = true;
        play(video);
    });

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            const video = entry.target;
            if (entry.isIntersecting) play(video);
            else video.pause();
        });
    }, { threshold: 0.35 });

    videos.forEach((video) => observer.observe(video));
}
