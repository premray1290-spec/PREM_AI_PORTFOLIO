
/* ==========================================
   PREM SAGAR — CINEMATIC PORTFOLIO
   PARTICLES + SCROLL + NAVIGATION
========================================== */

let activeAccentRgb = "34, 211, 238";
let activeAccent2Rgb = "167, 139, 250";

function syncThemeRgb() {
    const styles = getComputedStyle(document.documentElement);
    const val1 = styles.getPropertyValue("--accent-rgb").trim();
    const val2 = styles.getPropertyValue("--accent2-rgb").trim();
    if (val1) activeAccentRgb = val1;
    if (val2) activeAccent2Rgb = val2;
}

syncThemeRgb();

const canvas = document.getElementById("energyCanvas");
const intro = document.getElementById("home");

if (canvas && intro) {

    const ctx = canvas.getContext("2d");

    let W = 0;
    let H = 0;
    let particles = [];
    let animationId = null;
    let isRunning = false;

    const mouse = {
        x: -1000,
        y: -1000
    };

    /* CANVAS SIZE */

    function resizeCanvas() {

        const rect = intro.getBoundingClientRect();

        W = rect.width;
        H = rect.height;

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvas.width = W * dpr;
        canvas.height = H * dpr;

        canvas.style.width = W + "px";
        canvas.style.height = H + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        createParticles();
    }

    /* PARTICLE CLASS */

    class Particle {

        constructor() {
            this.reset(true);
        }

        reset(initial = false) {

            this.x = Math.random() * W;
            this.y = Math.random() * H;

            this.vx = (Math.random() - 0.5) * 0.45;
            this.vy = (Math.random() - 0.5) * 0.4;

            this.size = Math.random() * 1.4 + 0.4;

            this.opacity = Math.random() * 0.45 + 0.12;

            this.life = initial ? Math.random() * 200 : 0;

            this.maxLife = 150 + Math.random() * 180;
        }

        update() {

            this.life++;

            this.x += this.vx;
            this.y += this.vy;

            /* MOUSE INTERACTION */

            const dx = this.x - mouse.x;
            const dy = this.y - mouse.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 120 && distance > 0) {

                const force = (120 - distance) / 120;

                this.x += (dx / distance) * force * 1.3;
                this.y += (dy / distance) * force * 1.3;
            }

            /* PARTICLE RESET */

            if (
                this.life > this.maxLife ||
                this.x < -10 ||
                this.x > W + 10 ||
                this.y < -10 ||
                this.y > H + 10
            ) {
                this.reset();
            }
        }

        draw() {

            const fade = Math.max(
                0,
                Math.min(
                    1,
                    this.life / 25,
                    (this.maxLife - this.life) / 25
                )
            );

            ctx.beginPath();

            /* THEME-REACTIVE PARTICLES */

            ctx.fillStyle =
                `rgba(${activeAccentRgb}, ${this.opacity * fade})`;

            ctx.shadowBlur = 8;
            ctx.shadowColor = `rgba(${activeAccentRgb}, 0.65)`;

            ctx.arc(
                this.x,
                this.y,
                this.size,
                0,
                Math.PI * 2
            );

            ctx.fill();

            ctx.shadowBlur = 0;
        }
    }

    /* CREATE PARTICLES */

    function createParticles() {

        particles = [];

        const area = W * H;

        const isMobile = window.innerWidth < 768;

        const count = Math.min(
            isMobile ? 65 : 115,
            Math.floor(area / (isMobile ? 8500 : 6000))
        );

        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }

    /* ANIMATION LOOP */

    function animate() {

        if (!isRunning) return;

        ctx.clearRect(0, 0, W, H);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.update();
            p.draw();

            const mdx = p.x - mouse.x;
            const mdy = p.y - mouse.y;
            if (mdx * mdx + mdy * mdy < 165 * 165) {
                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const distSq = dx * dx + dy * dy;
                    if (distSq < 92 * 92) {
                        const alpha = (1 - Math.sqrt(distSq) / 92) * 0.25;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(${activeAccentRgb}, ${alpha})`;
                        ctx.lineWidth = 0.7;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }
            }
        }

        animationId = requestAnimationFrame(animate);
    }

    function startAnimation() {

        if (isRunning || document.hidden) return;

        isRunning = true;
        animate();
    }

    function stopAnimation() {

        isRunning = false;

        if (animationId !== null) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
    }

    /* MOUSE MOVEMENT */

    const heroAiConsole = document.getElementById("heroAiConsole");

    intro.addEventListener("pointermove", event => {

        const rect = canvas.getBoundingClientRect();

        mouse.x = event.clientX - rect.left;
        mouse.y = event.clientY - rect.top;

        if (heroAiConsole && rect.width > 0 && rect.height > 0) {
            const nx = (event.clientX - rect.left) / rect.width - 0.5;
            const ny = (event.clientY - rect.top) / rect.height - 0.5;
            heroAiConsole.style.setProperty("--tilt-x", `${(-ny * 6).toFixed(2)}deg`);
            heroAiConsole.style.setProperty("--tilt-y", `${(nx * 7).toFixed(2)}deg`);
        }

    });

    intro.addEventListener("pointerleave", () => {

        mouse.x = -1000;
        mouse.y = -1000;

        if (heroAiConsole) {
            heroAiConsole.style.setProperty("--tilt-x", "0deg");
            heroAiConsole.style.setProperty("--tilt-y", "0deg");
        }

    });

    /* RESIZE */

    let resizeTimeout;

    window.addEventListener("resize", () => {

        clearTimeout(resizeTimeout);

        resizeTimeout = setTimeout(resizeCanvas, 150);

    });

    /* INITIALIZE */

    resizeCanvas();
    startAnimation();

    /* VISIBILITY CONTROL */

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {
            stopAnimation();
        } else {
            startAnimation();
        }

    });
}


/* ==========================================
   CHAPTER 02 — SCROLL REVEAL
========================================== */

const revealElements = document.querySelectorAll(
    ".section-heading, .about-left, .about-right, " +
    ".about-pillars-grid, .about-metrics-bento, " +
    ".skills-universe-deck, .skill-card, .project-card, .experience-card, " +
    ".edu-trajectory-deck, .education-card, .contact-content, .contact-hub-grid, .contact-detail"
);

if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach((entry, index) => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);
                }

            });

        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -35px 0px"
        }
    );

    revealElements.forEach(element => {

        const parent = element.parentElement;
        if (parent) {
            const siblings = Array.from(parent.children).filter(el => el.matches(".skill-card, .project-card, .education-card, .contact-detail"));
            const idx = siblings.indexOf(element);
            if (idx > 0) {
                element.style.setProperty("--reveal-delay", `${Math.min(idx, 4) * 85}ms`);
            }
        }

        element.classList.add("reveal");

        revealObserver.observe(element);

    });

} else {

    revealElements.forEach(element => {
        element.classList.add("visible");
    });

}


/* ==========================================
   CHAPTER 03 — ACTIVE NAVIGATION
========================================== */

const pageSections = document.querySelectorAll(
    "#home, #about, #skills, #projects, " +
    "#experience, #education, #contact"
);

const navLinks = document.querySelectorAll(
    ".navbar .nav-links a"
);
const railDots = document.querySelectorAll(
    "#chapterRail .rail-dot"
);

if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    const currentId = entry.target.id;

                    navLinks.forEach(link => {

                        link.classList.remove("active");

                        if (
                            link.getAttribute("href") ===
                            "#" + currentId
                        ) {
                            link.classList.add("active");
                        }

                    });

                    railDots.forEach(dot => {
                        dot.classList.toggle("active", dot.dataset.rail === currentId);
                    });

                    pageSections.forEach(sec => {
                        sec.classList.toggle("is-current-chapter", sec.id === currentId);
                    });

                }

            });

        },
        {
            threshold: 0,
            rootMargin: "-35% 0px -55% 0px"
        }
    );

    pageSections.forEach(section => {

        sectionObserver.observe(section);

    });

}


/* ==========================================
   CHAPTER 04 — CINEMATIC SECTION TRANSITIONS
========================================== */

const CHAPTER_LABELS = {
    "#home": "01 / INTRO & AI CANVAS",
    "#about": "02 / ABOUT PREM",
    "#skills": "03 / EXPERTISE",
    "#projects": "04 / SELECTED WORK",
    "#experience": "05 / EXPERIENCE",
    "#education": "06 / EDUCATION",
    "#contact": "07 / LET'S CONNECT"
};

const ptCurtain = document.getElementById("pageTransitionCurtain");
const ptChapterName = document.getElementById("ptChapterName");
let ptTimer = null;

function navigateWithTransition(selector) {
    const target = document.querySelector(selector);
    if (!target) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion && ptCurtain) {
        if (ptChapterName) {
            ptChapterName.textContent = CHAPTER_LABELS[selector] || selector.replace("#", "").toUpperCase();
        }
        ptCurtain.classList.remove("active");
        void ptCurtain.offsetWidth;
        ptCurtain.classList.add("active");

        clearTimeout(ptTimer);
        ptTimer = setTimeout(() => {
            ptCurtain.classList.remove("active");
        }, 560);
    }

    setTimeout(() => {
        target.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "start"
        });
        target.classList.remove("section-arriving");
        void target.offsetWidth;
        target.classList.add("section-arriving");
        setTimeout(() => target.classList.remove("section-arriving"), 850);
    }, reduceMotion ? 0 : 120);
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
        const targetId = link.getAttribute("href");
        if (!targetId || targetId === "#" || !CHAPTER_LABELS[targetId]) return;
        event.preventDefault();
        navigateWithTransition(targetId);
    });
});


/* ==========================================
   CHAPTER 05 — BACK TO TOP
========================================== */

const backToTop = document.querySelector(".back-to-top");

if (backToTop) {

    backToTop.addEventListener("click", event => {

        event.preventDefault();
        navigateWithTransition("#home");

    });

}


/* ==========================================
   CHAPTER 06 — FOOTER YEAR
========================================== */

const footerYear = document.querySelector("[data-year]");

if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
}


/* ==========================================
   CHAPTER 07 — SCROLL PROGRESS & NAVBAR
========================================== */

const scrollProgress = document.getElementById("scrollProgress");
const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menuToggle");
const mobileNav = document.getElementById("mobileNav");

function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgress && docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        scrollProgress.style.width = `${pct}%`;
    }

    if (navbar) {
        navbar.classList.toggle("scrolled", scrollTop > 40);
    }
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

function closeMobileNav() {
    if (!menuToggle || !mobileNav) return;
    menuToggle.classList.remove("open");
    mobileNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    mobileNav.setAttribute("aria-hidden", "true");
}

if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("open");
        menuToggle.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        mobileNav.setAttribute("aria-hidden", String(!isOpen));
    });

    mobileNav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMobileNav);
    });
}


/* ==========================================
   CHAPTER 08 — TOAST HELPER & COPY ACTIONS
========================================== */

const toastEl = document.getElementById("toast");
let toastTimer = null;

function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove("show");
    }, 2600);
}

async function copyText(text, label = "Text") {
    try {
        await navigator.clipboard.writeText(text);
        showToast(`${label} copied: ${text}`);
    } catch {
        const input = document.createElement("textarea");
        input.value = text;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        showToast(`${label} copied: ${text}`);
    }
}

document.querySelectorAll("[data-copy]").forEach(button => {
    button.addEventListener("click", () => {
        copyText(
            button.dataset.copy || "",
            button.dataset.label || "Copied"
        );
    });
});


/* ==========================================
   CHAPTER 09 — ABOUT TABS & NEURAL CORE
========================================== */

const aboutTabs = document.querySelectorAll(".about-tab");
const aboutPanels = document.querySelectorAll(".about-tab-panel");

aboutTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        aboutTabs.forEach(btn => {
            const active = btn === tab;
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-selected", String(active));
        });
        aboutPanels.forEach(panel => {
            panel.classList.toggle("active", panel.dataset.panel === target);
        });
    });
});

const aboutVisual = document.getElementById("aboutVisual");
const aboutCoords = document.getElementById("aboutCoords");
const aboutCanvas = document.getElementById("aboutNeuralCanvas");

if (aboutVisual) {
    aboutVisual.addEventListener("pointermove", event => {
        const rect = aboutVisual.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        aboutVisual.style.setProperty("--mx", `${x}px`);
        aboutVisual.style.setProperty("--my", `${y}px`);

        const nx = x / rect.width - 0.5;
        const ny = y / rect.height - 0.5;
        aboutVisual.style.transform =
            `perspective(900px) rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 8).toFixed(2)}deg)`;

        if (aboutCoords) {
            const px = Math.round((x / rect.width) * 100);
            const py = Math.round((y / rect.height) * 100);
            aboutCoords.textContent =
                `X: ${String(px).padStart(2, "0")} · Y: ${String(py).padStart(2, "0")}`;
        }
    });

    aboutVisual.addEventListener("pointerleave", () => {
        aboutVisual.style.transform =
            "perspective(900px) rotateX(0deg) rotateY(0deg)";
        if (aboutCoords) {
            aboutCoords.textContent = "X: 00 · Y: 00";
        }
    });
}

if (aboutCanvas && aboutVisual) {
    const nCtx = aboutCanvas.getContext("2d");
    const nodes = [];
    const nodeCount = 24;
    let aW = 0;
    let aH = 0;
    let neuralAnimId = null;
    const pointer = { x: -999, y: -999 };

    function initNeuralNodes() {
        const host = aboutCanvas.parentElement || aboutVisual;
        const rect = host.getBoundingClientRect();
        aW = rect.width || 320;
        aH = rect.height || 180;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        aboutCanvas.width = aW * dpr;
        aboutCanvas.height = aH * dpr;
        nCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

        nodes.length = 0;
        for (let i = 0; i < nodeCount; i++) {
            nodes.push({
                x: Math.random() * aW,
                y: Math.random() * aH,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                r: Math.random() * 1.4 + 0.9
            });
        }
    }

    function drawNeuralFrame() {
        nCtx.clearRect(0, 0, aW, aH);

        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            n.x += n.vx;
            n.y += n.vy;

            if (n.x < 0 || n.x > aW) n.vx *= -1;
            if (n.y < 0 || n.y > aH) n.vy *= -1;

            const dxp = n.x - pointer.x;
            const dyp = n.y - pointer.y;
            const pDist = Math.hypot(dxp, dyp);
            if (pDist > 0 && pDist < 85) {
                n.x += (dxp / pDist) * 0.6;
                n.y += (dyp / pDist) * 0.6;
            }

            nCtx.beginPath();
            nCtx.fillStyle = `rgba(${activeAccentRgb}, 0.62)`;
            nCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
            nCtx.fill();

            for (let j = i + 1; j < nodes.length; j++) {
                const m = nodes[j];
                const dist = Math.hypot(n.x - m.x, n.y - m.y);
                if (dist < 85) {
                    const alpha = (1 - dist / 85) * 0.28;
                    nCtx.beginPath();
                    nCtx.strokeStyle = `rgba(${activeAccentRgb}, ${alpha})`;
                    nCtx.lineWidth = 0.8;
                    nCtx.moveTo(n.x, n.y);
                    nCtx.lineTo(m.x, m.y);
                    nCtx.stroke();
                }
            }
        }

        neuralAnimId = requestAnimationFrame(drawNeuralFrame);
    }

    aboutVisual.addEventListener("pointermove", event => {
        const rect = aboutCanvas.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
    });

    aboutVisual.addEventListener("pointerleave", () => {
        pointer.x = -999;
        pointer.y = -999;
    });

    window.addEventListener("resize", initNeuralNodes);

    initNeuralNodes();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        drawNeuralFrame();
    }
}


/* ==========================================
   CHAPTER 10 — SPOTLIGHT CARDS
========================================== */

document.querySelectorAll(".spotlight-card").forEach(card => {
    card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
});


/* ==========================================
   CHAPTER 11 — SKILLS & PROJECTS FILTERS
========================================== */

function setupFilterBar(barId, itemSelector, onFilter) {
    const bar = document.getElementById(barId);
    if (!bar) return;

    const buttons = bar.querySelectorAll(".filter-btn");
    const items = document.querySelectorAll(itemSelector);

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            const filter = btn.dataset.filter || "all";
            buttons.forEach(b => b.classList.toggle("active", b === btn));

            items.forEach(item => {
                const match = filter === "all" || item.dataset.category === filter;
                item.classList.toggle("is-filtered-out", !match);
                if (match) item.classList.add("visible");
            });

            if (onFilter) onFilter(filter);
        });
    });
}

setupFilterBar("skillFilterBar", ".skills-grid .skill-card");
setupFilterBar("projectFilterBar", ".projects-grid .project-card", filter => {
    const featured = document.querySelector(".project-card[data-project='car-price']");
    if (featured) {
        featured.classList.toggle("project-featured", filter === "all");
    }
});


/* ==========================================
   CHAPTER 12 — PROJECT PIPELINE MODAL
========================================== */

const PIPELINE_DATA = {
    "car-price": {
        eyebrow: "REGRESSION · MACHINE LEARNING",
        title: "Car Price Prediction",
        summary:
            "End-to-end supervised regression workflow predicting used car resale prices from vehicle specifications with a Random Forest Regressor (0.9633 Test R² Score).",
        tags: ["Python", "Pandas", "Scikit-learn", "Random Forest", "R²: 0.9633"],
        steps: [
            {
                title: "Data Cleaning & Preprocessing",
                desc: "Handled missing values, parsed vehicle attributes (year, fuel type, transmission, mileage), and removed outliers."
            },
            {
                title: "Feature Engineering & Encoding",
                desc: "Derived vehicle age features and applied categorical encoding so numeric and categorical signals align cleanly."
            },
            {
                title: "Random Forest Regression",
                desc: "Trained an ensemble Random Forest Regressor to capture non-linear pricing relationships across car segments."
            },
            {
                title: "Model Evaluation",
                desc: "Validated generalization on held-out test data, achieving a 0.9633 Test R² Score."
            }
        ]
    },
    "medistock": {
        eyebrow: "FORECASTING · DATA SCIENCE",
        title: "MediStock AI",
        summary:
            "Pharmacy demand forecasting pipeline built to analyze historical medicine sales trends and anticipate future inventory demand.",
        tags: ["Python", "Pandas", "Forecasting", "Machine Learning"],
        steps: [
            {
                title: "Historical Sales Exploration",
                desc: "Analyzed pharmacy transaction logs to uncover seasonality, demand spikes, and category-level movement."
            },
            {
                title: "Time-Aware Feature Engineering",
                desc: "Constructed date-part features, rolling averages, and lag indicators for sequential demand signals."
            },
            {
                title: "Predictive Modelling",
                desc: "Trained forecasting models to project upcoming unit demand across medication categories."
            },
            {
                title: "Inventory Decision Support",
                desc: "Translated model outputs into clear restocking insights to reduce stockouts and overstocking."
            }
        ]
    },
    "predictive-analytics": {
        eyebrow: "DATA ANALYSIS · MACHINE LEARNING",
        title: "Predictive Analytics",
        summary:
            "Structured analytical experiments focused on exploratory data analysis (EDA), classification pipelines, and comparative model evaluation.",
        tags: ["Python", "EDA", "Data Analysis", "Classification", "ML"],
        steps: [
            {
                title: "Exploratory Data Analysis",
                desc: "Visualized distributions, correlations, and class balances using Pandas, Matplotlib, and Seaborn."
            },
            {
                title: "Feature Transformation",
                desc: "Normalized skewed features, handled class imbalance, and selected informative predictors."
            },
            {
                title: "Classification Modelling",
                desc: "Built and compared supervised classification models across clean train-test splits."
            },
            {
                title: "Metric Evaluation",
                desc: "Assessed precision, recall, and accuracy trade-offs to select reliable predictive configurations."
            }
        ]
    }
};

const projectModal = document.getElementById("projectModal");
const modalClose = document.getElementById("modalClose");
const modalEyebrow = document.getElementById("modalEyebrow");
const modalTitle = document.getElementById("modalTitle");
const modalSummary = document.getElementById("modalSummary");
const pipelineSteps = document.getElementById("pipelineSteps");
const modalTags = document.getElementById("modalTags");
const modalPlayground = document.getElementById("modalPlayground");

function renderCarSimulator() {
    if (!modalPlayground) return;
    modalPlayground.innerHTML = `
        <div class="playground-head">
            <span>INTERACTIVE DEMO SIMULATION · RANDOM FOREST</span>
            <strong id="simPrice">₹ 6.85 Lakhs</strong>
        </div>
        <div class="playground-controls">
            <div class="pg-field">
                <label for="simAge">Vehicle Age <em id="simAgeVal">3 yrs</em></label>
                <input type="range" id="simAge" min="1" max="12" value="3">
            </div>
            <div class="pg-field">
                <label for="simKm">Mileage Driven <em id="simKmVal">28,000 km</em></label>
                <input type="range" id="simKm" min="5000" max="140000" step="2500" value="28000">
            </div>
        </div>
    `;

    const ageInput = document.getElementById("simAge");
    const kmInput = document.getElementById("simKm");
    const ageVal = document.getElementById("simAgeVal");
    const kmVal = document.getElementById("simKmVal");
    const priceOut = document.getElementById("simPrice");

    function updateSim() {
        const age = Number(ageInput.value);
        const km = Number(kmInput.value);
        ageVal.textContent = `${age} ${age === 1 ? "yr" : "yrs"}`;
        kmVal.textContent = `${km.toLocaleString("en-IN")} km`;
        const est = Math.max(1.4, 9.6 - age * 0.62 - (km / 10000) * 0.31);
        priceOut.textContent = `₹ ${est.toFixed(2)} Lakhs`;
    }

    ageInput.addEventListener("input", updateSim);
    kmInput.addEventListener("input", updateSim);
    updateSim();
}

function renderMediSimulator() {
    if (!modalPlayground) return;
    modalPlayground.innerHTML = `
        <div class="playground-head">
            <span>INTERACTIVE DEMAND FORECASTER · MEDISTOCK AI</span>
            <strong id="simMediOut">1,180 Units · Low Risk</strong>
        </div>
        <div class="playground-controls">
            <div class="pg-field">
                <label for="simMediBase">Avg Daily Demand <em id="simMediBaseVal">32 units</em></label>
                <input type="range" id="simMediBase" min="10" max="80" value="32">
            </div>
            <div class="pg-field">
                <label for="simMediSurge">Seasonal Surge <em id="simMediSurgeVal">+15%</em></label>
                <input type="range" id="simMediSurge" min="-10" max="60" step="5" value="15">
            </div>
        </div>
    `;

    const baseIn = document.getElementById("simMediBase");
    const surgeIn = document.getElementById("simMediSurge");
    const baseVal = document.getElementById("simMediBaseVal");
    const surgeVal = document.getElementById("simMediSurgeVal");
    const outEl = document.getElementById("simMediOut");

    function updateMedi() {
        const base = Number(baseIn.value);
        const surge = Number(surgeIn.value);
        baseVal.textContent = `${base} units`;
        surgeVal.textContent = `${surge >= 0 ? "+" : ""}${surge}%`;
        const restock = Math.round(base * 30 * (1 + surge / 100) * 1.1);
        const risk = surge >= 35 ? "High Surge Alert" : surge >= 15 ? "Optimal Buffer" : "Steady Stock";
        outEl.textContent = `${restock.toLocaleString("en-IN")} Units · ${risk}`;
    }

    baseIn.addEventListener("input", updateMedi);
    surgeIn.addEventListener("input", updateMedi);
    updateMedi();
}

function renderPredSimulator() {
    if (!modalPlayground) return;
    modalPlayground.innerHTML = `
        <div class="playground-head">
            <span>CLASSIFICATION THRESHOLD TUNER · F1 EXPLORER</span>
            <strong id="simPredOut">Precision 93% · Recall 92% · F1 0.93</strong>
        </div>
        <div class="playground-controls">
            <div class="pg-field">
                <label for="simPredThr">Decision Threshold <em id="simPredThrVal">0.50</em></label>
                <input type="range" id="simPredThr" min="25" max="85" step="5" value="50">
            </div>
        </div>
    `;

    const thrIn = document.getElementById("simPredThr");
    const thrVal = document.getElementById("simPredThrVal");
    const outEl = document.getElementById("simPredOut");

    function updatePred() {
        const thr = Number(thrIn.value) / 100;
        thrVal.textContent = thr.toFixed(2);
        const prec = Math.min(99, Math.round(78 + (thr - 0.25) * 34));
        const rec = Math.max(68, Math.round(98 - (thr - 0.25) * 42));
        const f1 = (2 * (prec / 100) * (rec / 100)) / ((prec / 100) + (rec / 100));
        outEl.textContent = `Precision ${prec}% · Recall ${rec}% · F1 ${f1.toFixed(2)}`;
    }

    thrIn.addEventListener("input", updatePred);
    updatePred();
}

function openProjectModal(projectKey) {
    const data = PIPELINE_DATA[projectKey];
    if (!data || !projectModal) return;

    modalEyebrow.textContent = data.eyebrow;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;

    pipelineSteps.innerHTML = data.steps
        .map(
            (step, index) => `
            <div class="pipeline-step">
                <div class="pipeline-step-num">0${index + 1}</div>
                <div>
                    <h4>${step.title}</h4>
                    <p>${step.desc}</p>
                </div>
            </div>`
        )
        .join("");

    if (modalPlayground) {
        if (projectKey === "car-price") {
            renderCarSimulator();
        } else if (projectKey === "medistock") {
            renderMediSimulator();
        } else if (projectKey === "predictive-analytics") {
            renderPredSimulator();
        } else {
            modalPlayground.innerHTML = "";
        }
    }

    modalTags.innerHTML = data.tags
        .map(tag => `<span>${tag}</span>`)
        .join("");

    projectModal.classList.add("open");
    projectModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.remove("open");
    projectModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

document.querySelectorAll("[data-open-project]").forEach(btn => {
    btn.addEventListener("click", () => {
        openProjectModal(btn.dataset.openProject);
    });
});

if (modalClose) {
    modalClose.addEventListener("click", closeProjectModal);
}

if (projectModal) {
    projectModal.addEventListener("click", event => {
        if (event.target === projectModal) closeProjectModal();
    });
}


/* ==========================================
   CHAPTER 13 — COMMAND PALETTE (CTRL/CMD+K)
========================================== */

const COMMANDS = [
    { label: "Go to Home", hint: "Section 01", run: () => scrollToSection("#home") },
    { label: "Go to About Me", hint: "Section 02", run: () => scrollToSection("#about") },
    { label: "Go to Skills", hint: "Section 03", run: () => scrollToSection("#skills") },
    { label: "Go to Projects", hint: "Section 04", run: () => scrollToSection("#projects") },
    { label: "Go to Experience", hint: "Section 05", run: () => scrollToSection("#experience") },
    { label: "Go to Education", hint: "Section 06", run: () => scrollToSection("#education") },
    { label: "Go to Contact", hint: "Section 07", run: () => scrollToSection("#contact") },
    {
        label: "Copy Email Address",
        hint: "premray1290@gmail.com",
        run: () => copyText("premray1290@gmail.com", "Email address")
    },
    {
        label: "Copy Phone Number",
        hint: "+91 62031 93911",
        run: () => copyText("+91 62031 93911", "Phone number")
    },
    {
        label: "Open GitHub Profile",
        hint: "External",
        run: () => window.open("https://github.com/premray1290-spec", "_blank", "noopener,noreferrer")
    },
    {
        label: "Open LinkedIn Profile",
        hint: "External",
        run: () => window.open("https://www.linkedin.com/in/prem-sagar-797681362/", "_blank", "noopener,noreferrer")
    },
    {
        label: "Open CV / Resume",
        hint: "PDF",
        run: () => window.open("Prem%20Data.pdf", "_blank", "noopener,noreferrer")
    },
    {
        label: "Theme: Aurora Cyan",
        hint: "Color Studio",
        run: () => applyTheme("aurora", true)
    },
    {
        label: "Theme: Emerald Matrix",
        hint: "Color Studio",
        run: () => applyTheme("emerald", true)
    },
    {
        label: "Theme: Crimson Eclipse",
        hint: "Color Studio",
        run: () => applyTheme("crimson", true)
    },
    {
        label: "Theme: Solar Gold",
        hint: "Color Studio",
        run: () => applyTheme("solar", true)
    }
];

function scrollToSection(selector) {
    if (typeof navigateWithTransition === "function") {
        navigateWithTransition(selector);
        return;
    }
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

const cmdBackdrop = document.getElementById("cmdBackdrop");
const cmdTrigger = document.getElementById("cmdTrigger");
const cmdInput = document.getElementById("cmdInput");
const cmdList = document.getElementById("cmdList");
let cmdSelectedIndex = 0;
let filteredCommands = COMMANDS;

function renderCommands(query = "") {
    if (!cmdList) return;
    const q = query.trim().toLowerCase();
    filteredCommands = COMMANDS.filter(
        c => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
    );
    cmdSelectedIndex = 0;

    if (!filteredCommands.length) {
        cmdList.innerHTML = `<div class="cmd-item">No matching command<span>Try "projects" or "email"</span></div>`;
        return;
    }

    cmdList.innerHTML = filteredCommands
        .map(
            (cmd, i) => `
            <button type="button" class="cmd-item ${i === 0 ? "selected" : ""}" data-cmd-index="${i}">
                ${cmd.label}
                <span>${cmd.hint}</span>
            </button>`
        )
        .join("");

    cmdList.querySelectorAll("[data-cmd-index]").forEach(item => {
        item.addEventListener("click", () => {
            const idx = Number(item.dataset.cmdIndex);
            executeCommand(idx);
        });
    });
}

function executeCommand(index) {
    const cmd = filteredCommands[index];
    if (!cmd) return;
    closeCommandPalette();
    cmd.run();
}

function openCommandPalette() {
    if (!cmdBackdrop || !cmdInput) return;
    cmdBackdrop.classList.add("open");
    cmdBackdrop.setAttribute("aria-hidden", "false");
    cmdInput.value = "";
    renderCommands("");
    setTimeout(() => cmdInput.focus(), 20);
}

function closeCommandPalette() {
    if (!cmdBackdrop) return;
    cmdBackdrop.classList.remove("open");
    cmdBackdrop.setAttribute("aria-hidden", "true");
}

if (cmdTrigger) {
    cmdTrigger.addEventListener("click", openCommandPalette);
}

if (cmdBackdrop) {
    cmdBackdrop.addEventListener("click", event => {
        if (event.target === cmdBackdrop) closeCommandPalette();
    });
}

if (cmdInput) {
    cmdInput.addEventListener("input", () => renderCommands(cmdInput.value));
    cmdInput.addEventListener("keydown", event => {
        if (!filteredCommands.length) return;
        if (event.key === "ArrowDown") {
            event.preventDefault();
            cmdSelectedIndex = (cmdSelectedIndex + 1) % filteredCommands.length;
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            cmdSelectedIndex = (cmdSelectedIndex - 1 + filteredCommands.length) % filteredCommands.length;
        } else if (event.key === "Enter") {
            event.preventDefault();
            executeCommand(cmdSelectedIndex);
            return;
        } else {
            return;
        }

        cmdList.querySelectorAll("[data-cmd-index]").forEach((el, idx) => {
            el.classList.toggle("selected", idx === cmdSelectedIndex);
        });
    });
}

document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (cmdBackdrop && cmdBackdrop.classList.contains("open")) {
            closeCommandPalette();
        } else {
            openCommandPalette();
        }
    } else if (event.key === "Escape") {
        closeCommandPalette();
        closeProjectModal();
        closeMobileNav();
    }
});


/* ==========================================
   CHAPTER 14 — LIVE THEME STUDIO
========================================== */

const THEME_META_COLORS = {
    aurora: "#050811",
    emerald: "#040b09",
    crimson: "#0b0609",
    solar: "#080706"
};

const THEME_LABELS = {
    aurora: "Aurora Cyan-Iris",
    emerald: "Emerald Matrix",
    crimson: "Crimson Eclipse",
    solar: "Solar Gold"
};

const THEME_SHORT_NAMES = {
    aurora: "Aurora",
    emerald: "Emerald",
    crimson: "Crimson",
    solar: "Solar"
};

const themeDots = document.querySelectorAll("[data-theme-set]");
const metaThemeColor = document.querySelector('meta[name="theme-color"]');
const activeThemeName = document.getElementById("activeThemeName");

function applyTheme(themeName, notify = false) {
    const validTheme = THEME_META_COLORS[themeName] ? themeName : "aurora";
    if (validTheme === "aurora") {
        document.documentElement.removeAttribute("data-theme");
    } else {
        document.documentElement.setAttribute("data-theme", validTheme);
    }

    themeDots.forEach(dot => {
        dot.classList.toggle("active", dot.dataset.themeSet === validTheme);
    });

    if (activeThemeName) {
        activeThemeName.textContent = THEME_SHORT_NAMES[validTheme] || "Aurora";
    }

    if (metaThemeColor) {
        metaThemeColor.setAttribute("content", THEME_META_COLORS[validTheme]);
    }

    syncThemeRgb();

    try {
        localStorage.setItem("prem_portfolio_theme", validTheme);
    } catch {
        // Ignore storage restrictions
    }

    if (notify) {
        showToast(`Theme switched: ${THEME_LABELS[validTheme]}`);
    }
}

themeDots.forEach(dot => {
    dot.addEventListener("click", () => {
        applyTheme(dot.dataset.themeSet || "aurora", true);
    });
});

try {
    const savedTheme = localStorage.getItem("prem_portfolio_theme");
    if (savedTheme && THEME_META_COLORS[savedTheme]) {
        applyTheme(savedTheme, false);
    }
} catch {
    // Ignore storage restrictions
}


/* ==========================================
   CHAPTER 15 — HERO ROLE CYCLE
========================================== */

const heroRoleCycle = document.getElementById("heroRoleCycle");
const HERO_ROLES = [
    "AI/ML Engineer",
    "Predictive Modeler",
    "Pattern Explorer",
    "Data Storyteller"
];

if (
    heroRoleCycle &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
    let roleIdx = 0;
    setInterval(() => {
        heroRoleCycle.classList.add("switching");
        setTimeout(() => {
            roleIdx = (roleIdx + 1) % HERO_ROLES.length;
            heroRoleCycle.textContent = HERO_ROLES[roleIdx];
            heroRoleCycle.classList.remove("switching");
        }, 250);
    }, 3200);
}


/* ==========================================
   CHAPTER 16 — INTERACTIVE HERO AI CANVAS
========================================== */

const heroAiCanvas = document.getElementById("heroAiCanvas");
const aiCanvasStage = document.getElementById("aiCanvasStage");
const aiStageBadge = document.getElementById("aiStageBadge");
const aiDockTitle = document.getElementById("aiDockTitle");
const aiDockMetric = document.getElementById("aiDockMetric");
const aiModeButtons = document.querySelectorAll("[data-ai-mode]");

if (heroAiCanvas && aiCanvasStage) {
    const aiCtx = heroAiCanvas.getContext("2d");
    let cW = 400;
    let cH = 370;
    let aiMode = "neural";
    let t = 0;
    const pointerStage = { x: 0.7, y: 0.45, inside: false };
    const shockwaves = [];
    const burstSparks = [];

    // Outer 3D Fibonacci Cortex (64 nodes) + Inner Nucleus Core (22 nodes)
    function makeFibonacciSphere(count) {
        const pts = [];
        const golden = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < count; i++) {
            const y = 1 - (i / (count - 1)) * 2;
            const r = Math.sqrt(1 - y * y);
            const theta = golden * i;
            pts.push({
                x: Math.cos(theta) * r,
                y,
                z: Math.sin(theta) * r,
                phase: Math.random() * Math.PI * 2
            });
        }
        return pts;
    }

    const N = 64;
    const sphereNodes = makeFibonacciSphere(N);
    const coreNodes = makeFibonacciSphere(22);

    // Curved synaptic comet pulses
    const pulses = Array.from({ length: 18 }, () => ({
        from: Math.floor(Math.random() * N),
        to: Math.floor(Math.random() * N),
        progress: Math.random(),
        speed: 0.011 + Math.random() * 0.014,
        arcLift: (Math.random() - 0.5) * 32
    }));

    // Scatter points for Regression Mode
    const scatterPts = Array.from({ length: 34 }, (_, idx) => {
        const nx = 0.04 + (idx / 33) * 0.92;
        const baseY = 0.78 - 0.56 * Math.pow(nx, 1.25) + Math.sin(nx * 8) * 0.05;
        const jitter = ((idx * 37) % 11 - 5) * 0.016;
        return { nx, ny: Math.min(0.88, Math.max(0.12, baseY + jitter)) };
    });

    // Quantum Vortex particles for Mode 4
    const vortexPts = Array.from({ length: 130 }, (_, idx) => ({
        angle: idx * 0.45,
        radius: 0.14 + (idx / 130) * 0.86,
        arm: idx % 3,
        speed: 0.35 + (1 - idx / 130) * 0.7,
        size: 1.4 + (idx % 4) * 0.55,
        zOffset: (Math.random() - 0.5) * 0.25
    }));

    function resizeAiCanvas() {
        const rect = aiCanvasStage.getBoundingClientRect();
        cW = rect.width || window.innerWidth;
        cH = rect.height || window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        heroAiCanvas.width = cW * dpr;
        heroAiCanvas.height = cH * dpr;
        aiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function getFocalCenter() {
        const isWide = cW >= 980;
        return {
            cx: isWide ? cW * 0.71 : cW * 0.5,
            cy: isWide ? cH * 0.43 : cH * 0.58
        };
    }

    function project3D(x, y, z, cosX, sinX, cosY, sinY, cx, cy, scale) {
        const x1 = x * cosY - z * sinY;
        const z1 = z * cosY + x * sinY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = z1 * cosX + y * sinX;
        const depth = 1 / (2.35 - z2 * 0.72);
        return {
            px: cx + x1 * scale * depth * 1.9,
            py: cy + y2 * scale * depth * 1.9,
            z: z2,
            depth
        };
    }

    function drawGyroRing(cx, cy, radius, tiltX, tiltZ, rotSpin, colorRgb, dash, satAngle) {
        const steps = 64;
        const cosTx = Math.cos(tiltX), sinTx = Math.sin(tiltX);
        const cosTz = Math.cos(tiltZ), sinTz = Math.sin(tiltZ);

        aiCtx.beginPath();
        for (let i = 0; i <= steps; i++) {
            const a = (i / steps) * Math.PI * 2 + rotSpin;
            const lx = Math.cos(a);
            const ly = Math.sin(a);
            // Rotate around X then Z
            const y1 = ly * cosTx;
            const z1 = ly * sinTx;
            const x2 = lx * cosTz - y1 * sinTz;
            const y2 = lx * sinTz + y1 * cosTz;
            const depth = 1 / (2.5 - z1 * 0.65);
            const px = cx + x2 * radius * depth * 2.05;
            const py = cy + y2 * radius * depth * 2.05;
            if (i === 0) aiCtx.moveTo(px, py);
            else aiCtx.lineTo(px, py);
        }
        aiCtx.strokeStyle = `rgba(${colorRgb}, 0.24)`;
        aiCtx.lineWidth = 1.05;
        if (dash) aiCtx.setLineDash(dash);
        aiCtx.stroke();
        aiCtx.setLineDash([]);

        // Orbiting luminous satellite on this 3D ring
        const sa = satAngle + rotSpin;
        const slx = Math.cos(sa);
        const sly = Math.sin(sa);
        const sy1 = sly * cosTx;
        const sz1 = sly * sinTx;
        const sx2 = slx * cosTz - sy1 * sinTz;
        const sy2 = slx * sinTz + sy1 * cosTz;
        const sDepth = 1 / (2.5 - sz1 * 0.65);
        const spx = cx + sx2 * radius * sDepth * 2.05;
        const spy = cy + sy2 * radius * sDepth * 2.05;

        aiCtx.beginPath();
        aiCtx.fillStyle = "#ffffff";
        aiCtx.shadowBlur = 14;
        aiCtx.shadowColor = `rgba(${colorRgb}, 1)`;
        aiCtx.arc(spx, spy, 3.1 * sDepth * 2.1, 0, Math.PI * 2);
        aiCtx.fill();
        aiCtx.shadowBlur = 0;
    }

    function drawNeuralMode() {
        const { cx, cy } = getFocalCenter();
        const scale = Math.min(cW, cH) * (cW >= 980 ? 0.34 : 0.32);
        const mouseX = pointerStage.x * cW;
        const mouseY = pointerStage.y * cH;

        const rotY = t * 0.38 + (pointerStage.inside ? (pointerStage.x - 0.5) * 1.5 : 0);
        const rotX = Math.sin(t * 0.28) * 0.34 + (pointerStage.inside ? (pointerStage.y - 0.5) * -1.2 : 0);
        const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

        // Counter-rotating inner core angles
        const cRotY = -t * 0.62 - (pointerStage.inside ? (pointerStage.x - 0.5) * 0.8 : 0);
        const cRotX = Math.cos(t * 0.35) * 0.4;
        const cCosY = Math.cos(cRotY), cSinY = Math.sin(cRotY);
        const cCosX = Math.cos(cRotX), cSinX = Math.sin(cRotX);

        // 1) Volumetric breathing AI Core plasma glow
        const breath = 0.88 + 0.12 * Math.sin(t * 2.1);
        const plasma = aiCtx.createRadialGradient(cx, cy, 4, cx, cy, scale * 0.92 * breath);
        plasma.addColorStop(0, `rgba(${activeAccentRgb}, 0.28)`);
        plasma.addColorStop(0.42, `rgba(${activeAccent2Rgb}, 0.12)`);
        plasma.addColorStop(1, "transparent");
        aiCtx.fillStyle = plasma;
        aiCtx.beginPath();
        aiCtx.arc(cx, cy, scale * 0.92 * breath, 0, Math.PI * 2);
        aiCtx.fill();

        // 2) Precision outer HUD degree ticks
        aiCtx.save();
        aiCtx.translate(cx, cy);
        aiCtx.rotate(t * 0.08);
        const hudR = scale * 1.34;
        for (let i = 0; i < 48; i++) {
            const ang = (i / 48) * Math.PI * 2;
            const len = i % 4 === 0 ? 9 : 4;
            aiCtx.beginPath();
            aiCtx.strokeStyle = i % 4 === 0
                ? `rgba(${activeAccentRgb}, 0.32)`
                : `rgba(${activeAccent2Rgb}, 0.16)`;
            aiCtx.lineWidth = i % 4 === 0 ? 1.2 : 0.8;
            aiCtx.moveTo(Math.cos(ang) * hudR, Math.sin(ang) * hudR);
            aiCtx.lineTo(Math.cos(ang) * (hudR + len), Math.sin(ang) * (hudR + len));
            aiCtx.stroke();
        }
        aiCtx.restore();

        // 3) 3D Tilted Gyroscopic Rings + Satellites
        drawGyroRing(cx, cy, scale * 1.12, 1.05, 0.35, t * 0.5, activeAccentRgb, [6, 7], t * 1.4);
        drawGyroRing(cx, cy, scale * 1.2, -0.95, -0.55, -t * 0.38, activeAccent2Rgb, [3, 8], t * 1.1 + 2.1);
        drawGyroRing(cx, cy, scale * 0.84, 0.65, 1.1, t * 0.65, activeAccentRgb, null, -t * 1.6 + 4.2);

        // Project outer cortex & inner nucleus
        const projected = sphereNodes.map((node, i) => ({
            ...project3D(node.x, node.y, node.z, cosX, sinX, cosY, sinY, cx, cy, scale),
            phase: node.phase,
            idx: i
        }));

        const projectedCore = coreNodes.map((node, i) => ({
            ...project3D(node.x, node.y, node.z, cCosX, cSinX, cCosY, cSinY, cx, cy, scale * 0.46),
            phase: node.phase,
            idx: i
        }));

        // 4) Inner Core lattice
        for (let i = 0; i < projectedCore.length; i++) {
            for (let j = i + 1; j < projectedCore.length; j++) {
                const a = projectedCore[i];
                const b = projectedCore[j];
                const d = Math.hypot(a.px - b.px, a.py - b.py);
                if (d < scale * 0.46) {
                    const alpha = (1 - d / (scale * 0.46)) * 0.34;
                    aiCtx.beginPath();
                    aiCtx.strokeStyle = `rgba(${activeAccent2Rgb}, ${alpha})`;
                    aiCtx.lineWidth = 0.85;
                    aiCtx.moveTo(a.px, a.py);
                    aiCtx.lineTo(b.px, b.py);
                    aiCtx.stroke();
                }
            }
        }

        // 5) Core-to-Cortex dendrite filaments
        for (let i = 0; i < projectedCore.length; i++) {
            const cNode = projectedCore[i];
            const oNode = projected[(i * 3) % projected.length];
            aiCtx.beginPath();
            aiCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.11)`;
            aiCtx.lineWidth = 0.7;
            aiCtx.moveTo(cNode.px, cNode.py);
            aiCtx.lineTo(oNode.px, oNode.py);
            aiCtx.stroke();
        }

        // 6) Outer Cortex connections
        for (let i = 0; i < projected.length; i++) {
            for (let j = i + 1; j < projected.length; j++) {
                const a = projected[i];
                const b = projected[j];
                const d = Math.hypot(a.px - b.px, a.py - b.py);
                if (d < scale * 0.62) {
                    const depthFade = Math.max(0.08, ((a.z + b.z) * 0.5 + 1.2) * 0.25);
                    const alpha = (1 - d / (scale * 0.62)) * depthFade;
                    aiCtx.beginPath();
                    aiCtx.strokeStyle = (i + j) % 3 === 0
                        ? `rgba(${activeAccent2Rgb}, ${alpha})`
                        : `rgba(${activeAccentRgb}, ${alpha})`;
                    aiCtx.lineWidth = 0.95;
                    aiCtx.moveTo(a.px, a.py);
                    aiCtx.lineTo(b.px, b.py);
                    aiCtx.stroke();
                }
            }
        }

        // 7) Curved Synaptic Comet Pulses along Bezier arcs
        pulses.forEach(p => {
            p.progress += p.speed;
            if (p.progress >= 1) {
                p.progress = 0;
                p.from = p.to;
                p.to = Math.floor(Math.random() * N);
            }
            const a = projected[p.from];
            const b = projected[p.to];
            const mx = (a.px + b.px) * 0.5;
            const my = (a.py + b.py) * 0.5 + p.arcLift;

            // Draw faint curved axon guide
            aiCtx.beginPath();
            aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.14)`;
            aiCtx.lineWidth = 0.8;
            aiCtx.moveTo(a.px, a.py);
            aiCtx.quadraticCurveTo(mx, my, b.px, b.py);
            aiCtx.stroke();

            // Draw 5-step comet trail
            for (let step = 4; step >= 0; step--) {
                const u = Math.max(0, p.progress - step * 0.035);
                const inv = 1 - u;
                const px = inv * inv * a.px + 2 * inv * u * mx + u * u * b.px;
                const py = inv * inv * a.py + 2 * inv * u * my + u * u * b.py;
                const fade = (5 - step) / 5;
                aiCtx.beginPath();
                aiCtx.fillStyle = step === 0
                    ? `rgba(255, 255, 255, 0.98)`
                    : `rgba(${activeAccent2Rgb}, ${fade * 0.65})`;
                if (step === 0) {
                    aiCtx.shadowBlur = 12;
                    aiCtx.shadowColor = `rgba(${activeAccentRgb}, 1)`;
                }
                aiCtx.arc(px, py, step === 0 ? 2.8 : 2.2 * fade, 0, Math.PI * 2);
                aiCtx.fill();
                aiCtx.shadowBlur = 0;
            }
        });

        // 8) Draw depth-sorted inner + outer nodes with cursor proximity flare
        const allNodes = [
            ...projectedCore.map(p => ({ ...p, isCore: true })),
            ...projected.map(p => ({ ...p, isCore: false }))
        ].sort((a, b) => a.z - b.z);

        allNodes.forEach(p => {
            const pulse = 0.76 + 0.24 * Math.sin(t * 2.8 + p.phase);
            const distCursor = pointerStage.inside ? Math.hypot(p.px - mouseX, p.py - mouseY) : 999;
            const hoverBoost = !p.isCore && distCursor < 95 ? (1 - distCursor / 95) : 0;

            const baseR = p.isCore ? 2.1 : 2.6;
            const r = Math.max(1.4, (baseR + p.z * 1.45) * pulse + hoverBoost * 2.6);
            const alpha = Math.min(1, Math.max(0.24, (p.z + 1.25) * 0.48) + hoverBoost * 0.45);

            if (hoverBoost > 0.15) {
                aiCtx.beginPath();
                aiCtx.strokeStyle = `rgba(${activeAccentRgb}, ${hoverBoost * 0.65})`;
                aiCtx.lineWidth = 1.2;
                aiCtx.arc(p.px, p.py, r + 4.5, 0, Math.PI * 2);
                aiCtx.stroke();
            }

            aiCtx.beginPath();
            aiCtx.fillStyle = p.isCore || p.idx % 4 === 0
                ? `rgba(${activeAccent2Rgb}, ${alpha})`
                : `rgba(${activeAccentRgb}, ${alpha})`;
            if (p.z > 0.35 || hoverBoost > 0.2) {
                aiCtx.shadowBlur = 10;
                aiCtx.shadowColor = `rgba(${activeAccentRgb}, 0.8)`;
            }
            aiCtx.arc(p.px, p.py, r, 0, Math.PI * 2);
            aiCtx.fill();
            aiCtx.shadowBlur = 0;

            // Specular highlight core on front nodes
            if (p.z > 0.25) {
                aiCtx.beginPath();
                aiCtx.fillStyle = `rgba(255, 255, 255, ${0.45 + hoverBoost * 0.5})`;
                aiCtx.arc(p.px, p.py, r * 0.42, 0, Math.PI * 2);
                aiCtx.fill();
            }
        });
    }

    function getPlotBounds() {
        const isWide = cW >= 980;
        const padLeft = isWide ? cW * 0.46 : 28;
        const padRight = isWide ? cW * 0.06 : 28;
        const padTop = isWide ? 118 : 110;
        const padBot = isWide ? 245 : 160;
        return {
            x: padLeft,
            y: padTop,
            w: Math.max(200, cW - padLeft - padRight),
            h: Math.max(180, cH - padTop - padBot)
        };
    }

    function drawGrid(bounds) {
        aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.08)`;
        aiCtx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = bounds.y + (bounds.h / 5) * i;
            aiCtx.beginPath();
            aiCtx.moveTo(bounds.x, y);
            aiCtx.lineTo(bounds.x + bounds.w, y);
            aiCtx.stroke();
        }
        for (let i = 0; i <= 6; i++) {
            const x = bounds.x + (bounds.w / 6) * i;
            aiCtx.beginPath();
            aiCtx.moveTo(x, bounds.y);
            aiCtx.lineTo(x, bounds.y + bounds.h);
            aiCtx.stroke();
        }
    }

    function drawRegressionMode() {
        const b = getPlotBounds();
        drawGrid(b);

        const curveY = nx => 0.8 - 0.58 * Math.pow(nx, 1.25) + Math.sin(nx * 8) * 0.05;

        scatterPts.forEach((pt, i) => {
            const bob = Math.sin(t * 2 + i) * 3;
            const px = b.x + pt.nx * b.w;
            const py = b.y + pt.ny * b.h + bob;
            const fitY = b.y + curveY(pt.nx) * b.h;

            aiCtx.beginPath();
            aiCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.25)`;
            aiCtx.lineWidth = 1;
            aiCtx.moveTo(px, py);
            aiCtx.lineTo(px, fitY);
            aiCtx.stroke();

            aiCtx.beginPath();
            aiCtx.fillStyle = `rgba(${activeAccent2Rgb}, 0.88)`;
            aiCtx.arc(px, py, 3.4, 0, Math.PI * 2);
            aiCtx.fill();
        });

        aiCtx.beginPath();
        for (let i = 0; i <= 70; i++) {
            const nx = 0.03 + (i / 70) * 0.94;
            const px = b.x + nx * b.w;
            const py = b.y + curveY(nx) * b.h;
            if (i === 0) aiCtx.moveTo(px, py);
            else aiCtx.lineTo(px, py);
        }
        aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.95)`;
        aiCtx.lineWidth = 2.8;
        aiCtx.shadowBlur = 14;
        aiCtx.shadowColor = `rgba(${activeAccentRgb}, 0.75)`;
        aiCtx.stroke();
        aiCtx.shadowBlur = 0;

        const scanNx = pointerStage.inside
            ? Math.min(0.96, Math.max(0.04, (pointerStage.x * cW - b.x) / b.w))
            : 0.06 + ((Math.sin(t * 0.9) + 1) * 0.5) * 0.88;
        const tx = b.x + scanNx * b.w;
        const ty = b.y + curveY(scanNx) * b.h;

        aiCtx.beginPath();
        aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.38)`;
        aiCtx.setLineDash([4, 5]);
        aiCtx.moveTo(tx, b.y);
        aiCtx.lineTo(tx, b.y + b.h);
        aiCtx.stroke();
        aiCtx.setLineDash([]);

        aiCtx.beginPath();
        aiCtx.fillStyle = "#ffffff";
        aiCtx.shadowBlur = 16;
        aiCtx.shadowColor = `rgba(${activeAccentRgb}, 1)`;
        aiCtx.arc(tx, ty, 5.5, 0, Math.PI * 2);
        aiCtx.fill();
        aiCtx.shadowBlur = 0;
    }

    function drawForecastMode() {
        const b = getPlotBounds();
        drawGrid(b);
        const split = 0.58;

        const val = nx =>
            0.55 - 0.18 * nx - Math.sin(nx * 10 + t * 0.8) * 0.12 - Math.cos(nx * 5) * 0.06;

        aiCtx.beginPath();
        for (let i = 0; i <= 32; i++) {
            const nx = split + (i / 32) * (1 - split);
            const spread = (i / 32) * 0.14;
            const px = b.x + nx * b.w;
            const py = b.y + (val(nx) - spread) * b.h;
            if (i === 0) aiCtx.moveTo(px, py);
            else aiCtx.lineTo(px, py);
        }
        for (let i = 32; i >= 0; i--) {
            const nx = split + (i / 32) * (1 - split);
            const spread = (i / 32) * 0.14;
            const px = b.x + nx * b.w;
            const py = b.y + (val(nx) + spread) * b.h;
            aiCtx.lineTo(px, py);
        }
        aiCtx.closePath();
        aiCtx.fillStyle = `rgba(${activeAccent2Rgb}, 0.18)`;
        aiCtx.fill();

        aiCtx.beginPath();
        for (let i = 0; i <= 44; i++) {
            const nx = (i / 44) * split;
            const px = b.x + nx * b.w;
            const py = b.y + val(nx) * b.h;
            if (i === 0) aiCtx.moveTo(px, py);
            else aiCtx.lineTo(px, py);
        }
        aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.95)`;
        aiCtx.lineWidth = 2.6;
        aiCtx.stroke();

        aiCtx.beginPath();
        aiCtx.setLineDash([6, 5]);
        for (let i = 0; i <= 32; i++) {
            const nx = split + (i / 32) * (1 - split);
            const px = b.x + nx * b.w;
            const py = b.y + val(nx) * b.h;
            if (i === 0) aiCtx.moveTo(px, py);
            else aiCtx.lineTo(px, py);
        }
        aiCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.95)`;
        aiCtx.lineWidth = 2.6;
        aiCtx.stroke();
        aiCtx.setLineDash([]);

        const sx = b.x + split * b.w;
        aiCtx.beginPath();
        aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.45)`;
        aiCtx.moveTo(sx, b.y);
        aiCtx.lineTo(sx, b.y + b.h);
        aiCtx.stroke();

        const endNx = pointerStage.inside
            ? Math.min(0.98, Math.max(0.02, (pointerStage.x * cW - b.x) / b.w))
            : split;
        const ex = b.x + endNx * b.w;
        const ey = b.y + val(endNx) * b.h;
        aiCtx.beginPath();
        aiCtx.fillStyle = "#ffffff";
        aiCtx.shadowBlur = 14;
        aiCtx.shadowColor = `rgba(${activeAccent2Rgb}, 1)`;
        aiCtx.arc(ex, ey, 5.2, 0, Math.PI * 2);
        aiCtx.fill();
        aiCtx.shadowBlur = 0;
    }

    function drawVortexMode() {
        const { cx, cy } = getFocalCenter();
        const maxR = Math.min(cW, cH) * (cW >= 980 ? 0.36 : 0.38);
        const tilt = pointerStage.inside ? (pointerStage.y - 0.5) * 0.45 : 0.22;
        const shiftX = pointerStage.inside ? (pointerStage.x - 0.5) * 40 : 0;

        vortexPts.forEach((pt, idx) => {
            const armOffset = (pt.arm * Math.PI * 2) / 3;
            const ang = pt.angle + armOffset + t * pt.speed;
            const r = pt.radius * maxR * (0.9 + 0.1 * Math.sin(t * 1.4 + idx));
            const px = cx + shiftX * pt.radius + Math.cos(ang) * r;
            const py = cy + Math.sin(ang) * r * (0.62 + tilt * 0.35) + pt.zOffset * 55;
            const alpha = Math.max(0.18, 0.9 - pt.radius * 0.45);

            aiCtx.beginPath();
            aiCtx.fillStyle = pt.arm % 2 === 0
                ? `rgba(${activeAccentRgb}, ${alpha})`
                : `rgba(${activeAccent2Rgb}, ${alpha})`;
            aiCtx.shadowBlur = pt.radius < 0.45 ? 10 : 0;
            aiCtx.shadowColor = `rgba(${activeAccentRgb}, 0.85)`;
            aiCtx.arc(px, py, pt.size, 0, Math.PI * 2);
            aiCtx.fill();
            aiCtx.shadowBlur = 0;
        });

        // Glowing vortex singularity core
        const coreGrad = aiCtx.createRadialGradient(cx + shiftX * 0.2, cy, 0, cx + shiftX * 0.2, cy, maxR * 0.28);
        coreGrad.addColorStop(0, `rgba(${activeAccentRgb}, 0.45)`);
        coreGrad.addColorStop(0.5, `rgba(${activeAccent2Rgb}, 0.16)`);
        coreGrad.addColorStop(1, "transparent");
        aiCtx.fillStyle = coreGrad;
        aiCtx.beginPath();
        aiCtx.arc(cx + shiftX * 0.2, cy, maxR * 0.28, 0, Math.PI * 2);
        aiCtx.fill();
    }

    function drawShockwavesAndSparks() {
        for (let i = shockwaves.length - 1; i >= 0; i--) {
            const sw = shockwaves[i];
            sw.r += 9;
            sw.alpha *= 0.94;
            aiCtx.beginPath();
            aiCtx.strokeStyle = `rgba(${activeAccentRgb}, ${sw.alpha})`;
            aiCtx.lineWidth = 2;
            aiCtx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
            aiCtx.stroke();
            if (sw.alpha < 0.02) shockwaves.splice(i, 1);
        }

        for (let i = burstSparks.length - 1; i >= 0; i--) {
            const sp = burstSparks[i];
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.vx *= 0.96;
            sp.vy *= 0.96;
            sp.life *= 0.93;
            aiCtx.beginPath();
            aiCtx.fillStyle = sp.alt
                ? `rgba(${activeAccent2Rgb}, ${sp.life})`
                : `rgba(${activeAccentRgb}, ${sp.life})`;
            aiCtx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
            aiCtx.fill();
            if (sp.life < 0.04) burstSparks.splice(i, 1);
        }
    }

    function spawnBurst(x, y, count = 16) {
        shockwaves.push({ x, y, r: 8, alpha: 0.78 });
        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
            const spd = 2.2 + Math.random() * 4.5;
            burstSparks.push({
                x,
                y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: 1.4 + Math.random() * 1.8,
                life: 0.95,
                alt: i % 2 === 0
            });
        }
    }

    // Shared real dataset helpers for both #heroAiCanvas & #wbPlotCanvas
    const EDA_BINS = [
        { label: "2L", count: 18 },
        { label: "4L", count: 34 },
        { label: "6L", count: 58 },
        { label: "8L", count: 84 },
        { label: "10L", count: 96 },
        { label: "12L", count: 79 },
        { label: "14L", count: 54 },
        { label: "16L", count: 36 },
        { label: "18L", count: 22 },
        { label: "20L", count: 12 }
    ];

    const AGENTIC_STAGES = [
        { name: "Planner", ms: 18, conf: 0.99 },
        { name: "RAG Index", ms: 42, conf: 0.97 },
        { name: "SQL Tool", ms: 31, conf: 0.98 },
        { name: "Verifier", ms: 14, conf: 0.995 }
    ];

    const GENAI_TOKENS = [
        { tok: "predict", p: 0.71 },
        { tok: "model", p: 0.14 },
        { tok: "score", p: 0.07 },
        { tok: "train", p: 0.04 },
        { tok: "fit", p: 0.02 },
        { tok: "eval", p: 0.01 },
        { tok: "pipe", p: 0.006 },
        { tok: "norm", p: 0.004 }
    ];

    const numpyWave = (x, phase) => Math.sin(x * 2.5 + phase) * Math.exp(-0.14 * x);
    const numpyGauss = x => 0.86 * Math.exp(-Math.pow(x - 4.2, 2) / 3.2);
    const dlTrainLoss = ep => 0.92 * Math.exp(-0.082 * ep) + 0.024;
    const dlValLoss = ep => 0.98 * Math.exp(-0.070 * ep) + 0.038 + Math.sin(ep * 0.6) * 0.012;

    function drawPlotLabel(ctx, text, x, y, color, align = "left", size = 10) {
        ctx.font = `600 ${size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.fillText(text, x, y);
    }

    function drawNumpyMode() {
        const b = getPlotBounds();
        drawGrid(b);
        const midY = b.y + b.h * 0.52;

        // Zero axis baseline
        aiCtx.beginPath();
        aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.25)`;
        aiCtx.lineWidth = 1;
        aiCtx.moveTo(b.x, midY);
        aiCtx.lineTo(b.x + b.w, midY);
        aiCtx.stroke();

        drawPlotLabel(aiCtx, "y1 = sin(2.5x)*exp(-0.14x)", b.x + 12, b.y + 18, `rgba(${activeAccentRgb}, 0.95)`);
        drawPlotLabel(aiCtx, "y2 = gaussian_pdf(mu=4.2)", b.x + 12, b.y + 34, `rgba(${activeAccent2Rgb}, 0.9)`);
        ["0.0", "2.5", "5.0", "7.5", "10.0"].forEach((lbl, idx) => {
            drawPlotLabel(aiCtx, lbl, b.x + (idx / 4) * b.w, b.y + b.h + 18, `rgba(${activeAccentRgb}, 0.65)`, "center", 10);
        });

        // Gaussian curve
        aiCtx.beginPath();
        for (let i = 0; i <= 90; i++) {
            const nx = i / 90;
            const xVal = nx * 10;
            const px = b.x + nx * b.w;
            const py = midY - numpyGauss(xVal) * (b.h * 0.42);
            if (i === 0) aiCtx.moveTo(px, py);
            else aiCtx.lineTo(px, py);
        }
        aiCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.85)`;
        aiCtx.setLineDash([5, 4]);
        aiCtx.lineWidth = 2;
        aiCtx.stroke();
        aiCtx.setLineDash([]);

        // Damped harmonic signal
        aiCtx.beginPath();
        for (let i = 0; i <= 120; i++) {
            const nx = i / 120;
            const xVal = nx * 10;
            const px = b.x + nx * b.w;
            const py = midY - numpyWave(xVal, t * 1.4) * (b.h * 0.42);
            if (i === 0) aiCtx.moveTo(px, py);
            else aiCtx.lineTo(px, py);
        }
        aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.95)`;
        aiCtx.lineWidth = 2.6;
        aiCtx.shadowBlur = 12;
        aiCtx.shadowColor = `rgba(${activeAccentRgb}, 0.7)`;
        aiCtx.stroke();
        aiCtx.shadowBlur = 0;

        // Interactive cursor trace
        const scanNx = pointerStage.inside
            ? Math.min(0.98, Math.max(0.02, (pointerStage.x * cW - b.x) / b.w))
            : 0.5 + 0.35 * Math.sin(t * 0.7);
        const sx = b.x + scanNx * b.w;
        const xVal = scanNx * 10;
        const yVal = numpyWave(xVal, t * 1.4);
        const sy = midY - yVal * (b.h * 0.42);

        aiCtx.beginPath();
        aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.4)`;
        aiCtx.setLineDash([3, 4]);
        aiCtx.moveTo(sx, b.y);
        aiCtx.lineTo(sx, b.y + b.h);
        aiCtx.stroke();
        aiCtx.setLineDash([]);

        aiCtx.beginPath();
        aiCtx.fillStyle = "#ffffff";
        aiCtx.arc(sx, sy, 5, 0, Math.PI * 2);
        aiCtx.fill();
        drawPlotLabel(aiCtx, `x=${xVal.toFixed(1)} y=${yVal.toFixed(2)}`, sx + 8, sy - 8, "#ffffff", scanNx > 0.72 ? "right" : "left", 10);
    }

    function drawDatavizMode() {
        const b = getPlotBounds();
        drawGrid(b);
        const barW = b.w / EDA_BINS.length;
        const maxC = 110;

        drawPlotLabel(aiCtx, "CAR PRICE DISTRIBUTION (n=301 · μ=7.1L)", b.x + 12, b.y + 18, `rgba(${activeAccentRgb}, 0.95)`);

        EDA_BINS.forEach((bin, i) => {
            const hNorm = bin.count / maxC;
            const pulse = 1 + 0.03 * Math.sin(t * 2 + i * 0.6);
            const bh = hNorm * b.h * 0.82 * pulse;
            const bx = b.x + i * barW + barW * 0.16;
            const bw = barW * 0.68;
            const by = b.y + b.h - bh;

            const grad = aiCtx.createLinearGradient(0, by, 0, b.y + b.h);
            grad.addColorStop(0, `rgba(${activeAccentRgb}, 0.72)`);
            grad.addColorStop(1, `rgba(${activeAccent2Rgb}, 0.14)`);
            aiCtx.fillStyle = grad;
            aiCtx.fillRect(bx, by, bw, bh);

            aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.85)`;
            aiCtx.lineWidth = 1.2;
            aiCtx.strokeRect(bx, by, bw, bh);

            drawPlotLabel(aiCtx, bin.label, bx + bw * 0.5, b.y + b.h + 16, `rgba(${activeAccentRgb}, 0.7)`, "center", 9.5);
        });

        // Smooth KDE curve over bins
        aiCtx.beginPath();
        EDA_BINS.forEach((bin, i) => {
            const px = b.x + (i + 0.5) * barW;
            const py = b.y + b.h - (bin.count / maxC) * b.h * 0.86;
            if (i === 0) aiCtx.moveTo(px, py);
            else {
                const prevX = b.x + (i - 0.5) * barW;
                const prevY = b.y + b.h - (EDA_BINS[i - 1].count / maxC) * b.h * 0.86;
                aiCtx.quadraticCurveTo(prevX, prevY, (prevX + px) * 0.5, (prevY + py) * 0.5);
            }
        });
        aiCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.98)`;
        aiCtx.lineWidth = 2.6;
        aiCtx.stroke();
    }

    function drawDeepLearningMode() {
        const b = getPlotBounds();
        drawGrid(b);

        drawPlotLabel(aiCtx, "EPOCH LOSS CONVERGENCE (AdamW · 50 Epochs)", b.x + 12, b.y + 18, `rgba(${activeAccentRgb}, 0.95)`);
        drawPlotLabel(aiCtx, "— Train Loss (0.032)   -- Val Loss (0.044)", b.x + 12, b.y + 34, `rgba(${activeAccent2Rgb}, 0.9)`);
        ["Ep 1", "Ep 12", "Ep 25", "Ep 38", "Ep 50"].forEach((lbl, i) => {
            drawPlotLabel(aiCtx, lbl, b.x + (i / 4) * b.w, b.y + b.h + 18, `rgba(${activeAccentRgb}, 0.65)`, "center", 10);
        });

        // Val loss (dashed)
        aiCtx.beginPath();
        aiCtx.setLineDash([6, 4]);
        for (let e = 0; e <= 50; e++) {
            const px = b.x + (e / 50) * b.w;
            const py = b.y + (1 - dlValLoss(e)) * b.h * 0.9 + b.h * 0.06;
            if (e === 0) aiCtx.moveTo(px, py);
            else aiCtx.lineTo(px, py);
        }
        aiCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.95)`;
        aiCtx.lineWidth = 2.2;
        aiCtx.stroke();
        aiCtx.setLineDash([]);

        // Train loss (solid)
        aiCtx.beginPath();
        for (let e = 0; e <= 50; e++) {
            const px = b.x + (e / 50) * b.w;
            const py = b.y + (1 - dlTrainLoss(e)) * b.h * 0.9 + b.h * 0.06;
            if (e === 0) aiCtx.moveTo(px, py);
            else aiCtx.lineTo(px, py);
        }
        aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.98)`;
        aiCtx.lineWidth = 2.8;
        aiCtx.shadowBlur = 12;
        aiCtx.shadowColor = `rgba(${activeAccentRgb}, 0.75)`;
        aiCtx.stroke();
        aiCtx.shadowBlur = 0;

        const epPos = pointerStage.inside
            ? Math.round(Math.min(50, Math.max(1, ((pointerStage.x * cW - b.x) / b.w) * 50)))
            : Math.round(((Math.sin(t * 0.7) + 1) * 0.5) * 49) + 1;
        const ex = b.x + (epPos / 50) * b.w;
        const ey = b.y + (1 - dlTrainLoss(epPos)) * b.h * 0.9 + b.h * 0.06;
        aiCtx.beginPath();
        aiCtx.fillStyle = "#ffffff";
        aiCtx.arc(ex, ey, 5.2, 0, Math.PI * 2);
        aiCtx.fill();
        drawPlotLabel(aiCtx, `ep=${epPos} loss=${dlTrainLoss(epPos).toFixed(3)}`, ex + 8, ey - 8, "#ffffff", epPos > 36 ? "right" : "left", 10);
    }

    function drawAgenticMode() {
        const b = getPlotBounds();
        drawGrid(b);
        drawPlotLabel(aiCtx, "MULTI-AGENT EXECUTION & STEP LATENCY", b.x + 12, b.y + 18, `rgba(${activeAccentRgb}, 0.95)`);

        const nodeY = b.y + b.h * 0.28;
        const barBase = b.y + b.h * 0.92;
        const stepW = b.w / AGENTIC_STAGES.length;

        // Connecting pipeline spine & flowing packet
        const startX = b.x + stepW * 0.5;
        const endX = b.x + b.w - stepW * 0.5;
        aiCtx.beginPath();
        aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.35)`;
        aiCtx.lineWidth = 2;
        aiCtx.moveTo(startX, nodeY);
        aiCtx.lineTo(endX, nodeY);
        aiCtx.stroke();

        const pktProgress = (t * 0.35) % 1;
        const pktX = startX + pktProgress * (endX - startX);
        aiCtx.beginPath();
        aiCtx.fillStyle = "#ffffff";
        aiCtx.shadowBlur = 14;
        aiCtx.shadowColor = `rgba(${activeAccentRgb}, 1)`;
        aiCtx.arc(pktX, nodeY, 4.5, 0, Math.PI * 2);
        aiCtx.fill();
        aiCtx.shadowBlur = 0;

        AGENTIC_STAGES.forEach((st, i) => {
            const cx = b.x + (i + 0.5) * stepW;
            const active = Math.abs(pktProgress * 3 - i) < 0.55;

            // Node circle
            aiCtx.beginPath();
            aiCtx.fillStyle = active ? `rgba(${activeAccentRgb}, 0.95)` : `rgba(${activeAccent2Rgb}, 0.28)`;
            aiCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.9)`;
            aiCtx.lineWidth = 2;
            aiCtx.arc(cx, nodeY, active ? 15 : 12, 0, Math.PI * 2);
            aiCtx.fill();
            aiCtx.stroke();
            drawPlotLabel(aiCtx, st.name, cx, nodeY - 22, "#ffffff", "center", 10);

            // Step latency bar below
            const bh = (st.ms / 50) * (b.h * 0.4);
            const bw = stepW * 0.42;
            aiCtx.fillStyle = active ? `rgba(${activeAccentRgb}, 0.78)` : `rgba(${activeAccent2Rgb}, 0.38)`;
            aiCtx.fillRect(cx - bw * 0.5, barBase - bh, bw, bh);
            drawPlotLabel(aiCtx, `${st.ms}ms`, cx, barBase - bh - 6, `rgba(${activeAccentRgb}, 0.9)`, "center", 9.5);
        });
    }

    function drawGenAiMode() {
        const b = getPlotBounds();
        drawGrid(b);
        drawPlotLabel(aiCtx, "NEXT-TOKEN SOFTMAX PROBABILITY (temp=0.3)", b.x + 12, b.y + 18, `rgba(${activeAccentRgb}, 0.95)`);

        const rowH = (b.h * 0.78) / GENAI_TOKENS.length;
        GENAI_TOKENS.forEach((tk, i) => {
            const ry = b.y + 38 + i * rowH;
            const barMax = b.w * 0.68;
            const shimmer = i === 0 ? 0.02 * Math.sin(t * 3) : 0;
            const w = Math.max(8, (tk.p + shimmer) * barMax);
            const barX = b.x + 76;

            drawPlotLabel(aiCtx, tk.tok, b.x + 68, ry + rowH * 0.52, `rgba(${activeAccentRgb}, 0.9)`, "right", 10);
            const grad = aiCtx.createLinearGradient(barX, 0, barX + w, 0);
            grad.addColorStop(0, `rgba(${activeAccentRgb}, 0.9)`);
            grad.addColorStop(1, `rgba(${activeAccent2Rgb}, 0.55)`);
            aiCtx.fillStyle = grad;
            aiCtx.fillRect(barX, ry + 4, w, Math.max(8, rowH - 10));
            drawPlotLabel(aiCtx, `${(tk.p * 100).toFixed(1)}%`, barX + w + 8, ry + rowH * 0.52, "#ffffff", "left", 9.5);
        });
    }

    function renderAiFrame() {
        aiCtx.clearRect(0, 0, cW, cH);
        if (aiMode === "neural") drawNeuralMode();
        else if (aiMode === "numpy") drawNumpyMode();
        else if (aiMode === "dataviz") drawDatavizMode();
        else if (aiMode === "regression") drawRegressionMode();
        else if (aiMode === "deeplearning") drawDeepLearningMode();
        else if (aiMode === "agentic") drawAgenticMode();
        else if (aiMode === "genai") drawGenAiMode();
        else if (aiMode === "forecast") drawForecastMode();
        else drawVortexMode();

        drawShockwavesAndSparks();
        renderWbPlot();
        t += 0.016;
        requestAnimationFrame(renderAiFrame);
    }

    const MODE_META = {
        neural: {
            badge: "3D SYNAPTIC MESH",
            hint: "Click anywhere to pulse ⚡",
            title: "Car Price Prediction",
            metric: '0.9633 <em>R²</em>'
        },
        numpy: {
            badge: "NUMPY · FFT & GAUSSIAN",
            hint: "Move cursor to trace sin(x)e^-x",
            title: "NumPy Numerical Engine",
            metric: '128-pt <em>Array</em>'
        },
        dataviz: {
            badge: "EDA · PRICE DISTRIBUTION",
            hint: "10 bins + KDE · n=301",
            title: "Exploratory Data Viz",
            metric: 'μ=7.1L <em>EDA</em>'
        },
        regression: {
            badge: "REGRESSION FIT · R² 0.9633",
            hint: "Move cursor to trace ŷ",
            title: "Car Price Prediction",
            metric: 'Random Forest <em>ML</em>'
        },
        deeplearning: {
            badge: "DEEP LEARNING · LOSS CURVE",
            hint: "Move cursor to inspect Epoch",
            title: "Neural Convergence",
            metric: '97.8% <em>Acc</em>'
        },
        agentic: {
            badge: "AGENTIC AI · ORCHESTRATOR",
            hint: "4-Step Autonomous Pipeline",
            title: "Multi-Agent Flow",
            metric: '105ms <em>Avg</em>'
        },
        genai: {
            badge: "GENERATIVE AI · SOFTMAX",
            hint: "Top-k Token Probabilities",
            title: "LLM Token Engine",
            metric: '84.6 <em>tok/s</em>'
        },
        forecast: {
            badge: "TIME-SERIES HORIZON",
            hint: "Move cursor to scrub horizon",
            title: "MediStock AI",
            metric: 'Forecasting <em>AI</em>'
        },
        vortex: {
            badge: "QUANTUM DATA VORTEX",
            hint: "Click to warp spiral ⚡",
            title: "Predictive Analytics",
            metric: 'EDA & <em>ML</em>'
        }
    };

    function setAiMode(nextMode) {
        aiMode = nextMode || "neural";
        aiModeButtons.forEach(b => {
            const active = b.dataset.aiMode === aiMode;
            b.classList.toggle("active", active);
            b.setAttribute("aria-selected", String(active));
        });

        const meta = MODE_META[aiMode];
        if (aiStageBadge && meta) {
            aiStageBadge.innerHTML = `<span>${meta.badge}</span><small>${meta.hint}</small>`;
        }
        if (aiDockTitle && meta) aiDockTitle.textContent = meta.title;
        if (aiDockMetric && meta) aiDockMetric.innerHTML = meta.metric;

        const { cx, cy } = getFocalCenter();
        spawnBurst(cx, cy, 18);
    }

    aiModeButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            setAiMode(btn.dataset.aiMode || "neural");
        });
    });

    const STACK_SNIPPETS = {
        python: {
            mode: "neural",
            plotTitle: "PYTHON · NEURAL TELEMETRY",
            readout: "nodes=86 · sync=99.4% · 60fps",
            code: "prem.explore(data)  # Uncovering patterns with Python & AI",
            out: "kernel ready · 86 synaptic nodes · 60fps neural mesh"
        },
        numpy: {
            mode: "numpy",
            plotTitle: "NUMPY · DAMPED WAVE & GAUSSIAN",
            readout: "shape=(128,) · max=0.984 · std=0.612",
            code: "np.sin(2.5*x) * np.exp(-0.14*x)  # Fourier & Gaussian Vector",
            out: "ndarray computed in 0.4ms · μ=0.004 · peak=0.984"
        },
        dataviz: {
            mode: "dataviz",
            plotTitle: "DATA VIZ · HISTOGRAM + KDE CURVE",
            readout: "bins=10 · median=₹6.8L · n=301",
            code: "sns.histplot(df['price'], kde=True)  # Exploratory Data Viz",
            out: "skew=0.34 · IQR=[4.5L, 9.4L] · 10 bins + KDE synced"
        },
        ml: {
            mode: "regression",
            plotTitle: "MACHINE LEARNING · RANDOM FOREST FIT",
            readout: "R²=0.9633 · MAE=0.31L · trees=180",
            code: "RandomForestRegressor(n_estimators=180).score(X_test, y_test)",
            out: "test R²=0.9633 · RMSE=0.41L · top_feat=Present_Price"
        },
        dl: {
            mode: "deeplearning",
            plotTitle: "DEEP LEARNING · TRAIN vs VAL LOSS",
            readout: "epoch=50 · loss=0.032 · acc=97.8%",
            code: "model.fit(X, y, epochs=50, opt='AdamW')  # Neural Training",
            out: "converged ep 50/50 · train_loss=0.032 · val_loss=0.044"
        },
        agentic: {
            mode: "agentic",
            plotTitle: "AGENTIC AI · TOOL PIPELINE LATENCY",
            readout: "steps=4/4 · avg=105ms · conf=0.98",
            code: "orchestrator.run([Planner, RAG, SQLTool, Verifier])",
            out: "Planner(18ms) → RAG(42ms) → SQL(31ms) → Verify(14ms)"
        },
        genai: {
            mode: "genai",
            plotTitle: "GENERATIVE AI · TOKEN SOFTMAX",
            readout: "top1='predict' 71% · 84.6 tok/s",
            code: "llm.generate(prompt, temp=0.3, top_p=0.92)  # Next-Token",
            out: "tokens/s=84.6 · softmax_top1=0.71 · perplexity=3.42"
        }
    };

    const stackChips = Array.from(document.querySelectorAll(".stack-chip"));
    const heroTerminal = document.getElementById("heroTerminal");
    const heroCodeLine = document.getElementById("heroCodeLine");
    const heroCodeOutput = document.getElementById("heroCodeOutput");
    const termRunBtn = document.getElementById("termRunBtn");
    const wbPlotCanvas = document.getElementById("wbPlotCanvas");
    const wbCtx = wbPlotCanvas ? wbPlotCanvas.getContext("2d") : null;
    const wbPlotTitle = document.getElementById("wbPlotTitle");
    const wbPlotReadout = document.getElementById("wbPlotReadout");
    let activeStackKey = "python";
    let wbHoverNx = null;
    let stackIndex = 0;
    let typeTimer = null;

    function resizeWbPlot() {
        if (!wbPlotCanvas || !wbCtx) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = wbPlotCanvas.clientWidth || 480;
        const h = wbPlotCanvas.clientHeight || 82;
        wbPlotCanvas.width = Math.round(w * dpr);
        wbPlotCanvas.height = Math.round(h * dpr);
        wbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function renderWbPlot() {
        if (!wbPlotCanvas || !wbCtx) return;
        const w = wbPlotCanvas.clientWidth || 480;
        const h = wbPlotCanvas.clientHeight || 82;
        const pad = { l: 6, r: 6, t: 8, b: 14 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;

        wbCtx.clearRect(0, 0, w, h);

        // Subtle baseline & grid
        wbCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.1)`;
        wbCtx.lineWidth = 1;
        [0.25, 0.5, 0.75, 1].forEach(frac => {
            const y = pad.t + ph * frac;
            wbCtx.beginPath();
            wbCtx.moveTo(pad.l, y);
            wbCtx.lineTo(pad.l + pw, y);
            wbCtx.stroke();
        });

        if (activeStackKey === "python") {
            wbCtx.beginPath();
            for (let i = 0; i <= 72; i++) {
                const nx = i / 72;
                const px = pad.l + nx * pw;
                const py = pad.t + ph * (0.5 - 0.34 * Math.sin(nx * 14 + t * 2.5) * Math.sin(nx * Math.PI));
                if (i === 0) wbCtx.moveTo(px, py);
                else wbCtx.lineTo(px, py);
            }
            wbCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.92)`;
            wbCtx.lineWidth = 1.9;
            wbCtx.stroke();
        } else if (activeStackKey === "numpy") {
            const mid = pad.t + ph * 0.52;
            wbCtx.beginPath();
            for (let i = 0; i <= 80; i++) {
                const nx = i / 80;
                const px = pad.l + nx * pw;
                const py = mid - numpyGauss(nx * 10) * ph * 0.44;
                if (i === 0) wbCtx.moveTo(px, py);
                else wbCtx.lineTo(px, py);
            }
            wbCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.85)`;
            wbCtx.setLineDash([4, 3]);
            wbCtx.lineWidth = 1.4;
            wbCtx.stroke();
            wbCtx.setLineDash([]);

            wbCtx.beginPath();
            for (let i = 0; i <= 90; i++) {
                const nx = i / 90;
                const px = pad.l + nx * pw;
                const py = mid - numpyWave(nx * 10, t * 1.4) * ph * 0.44;
                if (i === 0) wbCtx.moveTo(px, py);
                else wbCtx.lineTo(px, py);
            }
            wbCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.95)`;
            wbCtx.lineWidth = 2;
            wbCtx.stroke();

            if (wbHoverNx !== null && wbPlotReadout) {
                const xv = wbHoverNx * 10;
                const yv = numpyWave(xv, t * 1.4);
                wbPlotReadout.textContent = `x=${xv.toFixed(2)} · y=${yv.toFixed(3)} · gauss=${numpyGauss(xv).toFixed(2)}`;
            }
        } else if (activeStackKey === "dataviz") {
            const bw = pw / EDA_BINS.length;
            EDA_BINS.forEach((bin, i) => {
                const bh = (bin.count / 100) * ph * 0.88;
                const bx = pad.l + i * bw + bw * 0.18;
                wbCtx.fillStyle = `rgba(${activeAccentRgb}, 0.65)`;
                wbCtx.fillRect(bx, pad.t + ph - bh, bw * 0.64, bh);
            });
            wbCtx.beginPath();
            EDA_BINS.forEach((bin, i) => {
                const px = pad.l + (i + 0.5) * bw;
                const py = pad.t + ph - (bin.count / 100) * ph * 0.9;
                if (i === 0) wbCtx.moveTo(px, py);
                else wbCtx.lineTo(px, py);
            });
            wbCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.95)`;
            wbCtx.lineWidth = 1.8;
            wbCtx.stroke();

            if (wbHoverNx !== null && wbPlotReadout) {
                const bi = Math.min(EDA_BINS.length - 1, Math.max(0, Math.floor(wbHoverNx * EDA_BINS.length)));
                wbPlotReadout.textContent = `price≈₹${EDA_BINS[bi].label} · count=${EDA_BINS[bi].count} cars`;
            }
        } else if (activeStackKey === "ml") {
            const curve = nx => 0.82 - 0.62 * Math.pow(nx, 1.25) + Math.sin(nx * 8) * 0.05;
            scatterPts.slice(0, 14).forEach(pt => {
                wbCtx.beginPath();
                wbCtx.fillStyle = `rgba(${activeAccent2Rgb}, 0.85)`;
                wbCtx.arc(pad.l + pt.nx * pw, pad.t + pt.ny * ph, 2.2, 0, Math.PI * 2);
                wbCtx.fill();
            });
            wbCtx.beginPath();
            for (let i = 0; i <= 50; i++) {
                const nx = i / 50;
                const px = pad.l + nx * pw;
                const py = pad.t + curve(nx) * ph;
                if (i === 0) wbCtx.moveTo(px, py);
                else wbCtx.lineTo(px, py);
            }
            wbCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.98)`;
            wbCtx.lineWidth = 2;
            wbCtx.stroke();

            if (wbHoverNx !== null && wbPlotReadout) {
                const pred = 2 + wbHoverNx * 16.5;
                wbPlotReadout.textContent = `ŷ=₹${pred.toFixed(1)}L · R²=0.9633`;
            }
        } else if (activeStackKey === "dl") {
            wbCtx.beginPath();
            wbCtx.setLineDash([4, 3]);
            for (let e = 0; e <= 50; e++) {
                const px = pad.l + (e / 50) * pw;
                const py = pad.t + (1 - dlValLoss(e)) * ph * 0.92;
                if (e === 0) wbCtx.moveTo(px, py);
                else wbCtx.lineTo(px, py);
            }
            wbCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.9)`;
            wbCtx.lineWidth = 1.6;
            wbCtx.stroke();
            wbCtx.setLineDash([]);

            wbCtx.beginPath();
            for (let e = 0; e <= 50; e++) {
                const px = pad.l + (e / 50) * pw;
                const py = pad.t + (1 - dlTrainLoss(e)) * ph * 0.92;
                if (e === 0) wbCtx.moveTo(px, py);
                else wbCtx.lineTo(px, py);
            }
            wbCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.98)`;
            wbCtx.lineWidth = 2;
            wbCtx.stroke();

            if (wbHoverNx !== null && wbPlotReadout) {
                const ep = Math.round(wbHoverNx * 50);
                wbPlotReadout.textContent = `epoch=${ep} · train=${dlTrainLoss(ep).toFixed(3)} · val=${dlValLoss(ep).toFixed(3)}`;
            }
        } else if (activeStackKey === "agentic") {
            const stepW = pw / AGENTIC_STAGES.length;
            const cy = pad.t + ph * 0.5;
            wbCtx.beginPath();
            wbCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.4)`;
            wbCtx.lineWidth = 1.6;
            wbCtx.moveTo(pad.l + stepW * 0.5, cy);
            wbCtx.lineTo(pad.l + pw - stepW * 0.5, cy);
            wbCtx.stroke();

            const pktX = pad.l + stepW * 0.5 + ((t * 0.35) % 1) * (pw - stepW);
            wbCtx.beginPath();
            wbCtx.fillStyle = "#ffffff";
            wbCtx.arc(pktX, cy, 3, 0, Math.PI * 2);
            wbCtx.fill();

            AGENTIC_STAGES.forEach((st, i) => {
                const cx = pad.l + (i + 0.5) * stepW;
                wbCtx.beginPath();
                wbCtx.fillStyle = `rgba(${activeAccentRgb}, 0.28)`;
                wbCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.9)`;
                wbCtx.arc(cx, cy, 7, 0, Math.PI * 2);
                wbCtx.fill();
                wbCtx.stroke();
                drawPlotLabel(wbCtx, `${st.name} ${st.ms}ms`, cx, cy + 19, `rgba(${activeAccentRgb}, 0.85)`, "center", 8.5);
            });
        } else if (activeStackKey === "genai") {
            const bw = pw / GENAI_TOKENS.length;
            GENAI_TOKENS.forEach((tk, i) => {
                const bh = Math.max(4, tk.p * ph * 0.95);
                const bx = pad.l + i * bw + bw * 0.18;
                wbCtx.fillStyle = i === 0 ? `rgba(${activeAccentRgb}, 0.92)` : `rgba(${activeAccent2Rgb}, 0.6)`;
                wbCtx.fillRect(bx, pad.t + ph - bh, bw * 0.64, bh);
                drawPlotLabel(wbCtx, tk.tok.slice(0, 4), bx + bw * 0.32, h - 2, `rgba(${activeAccentRgb}, 0.72)`, "center", 8);
            });
            if (wbHoverNx !== null && wbPlotReadout) {
                const ti = Math.min(GENAI_TOKENS.length - 1, Math.max(0, Math.floor(wbHoverNx * GENAI_TOKENS.length)));
                wbPlotReadout.textContent = `token='${GENAI_TOKENS[ti].tok}' · prob=${(GENAI_TOKENS[ti].p * 100).toFixed(1)}%`;
            }
        }

        if (wbHoverNx !== null) {
            const hx = pad.l + wbHoverNx * pw;
            wbCtx.beginPath();
            wbCtx.strokeStyle = `rgba(255, 255, 255, 0.35)`;
            wbCtx.setLineDash([3, 3]);
            wbCtx.moveTo(hx, pad.t);
            wbCtx.lineTo(hx, pad.t + ph);
            wbCtx.stroke();
            wbCtx.setLineDash([]);
        }
    }

    if (wbPlotCanvas) {
        wbPlotCanvas.addEventListener("pointermove", e => {
            const r = wbPlotCanvas.getBoundingClientRect();
            wbHoverNx = Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1)));
        });
        wbPlotCanvas.addEventListener("pointerleave", () => {
            wbHoverNx = null;
            const info = STACK_SNIPPETS[activeStackKey];
            if (wbPlotReadout && info) wbPlotReadout.textContent = info.readout;
        });
        window.addEventListener("resize", resizeWbPlot);
        resizeWbPlot();
    }

    function typeCodeLine(text) {
        if (!heroCodeLine) return;
        clearInterval(typeTimer);
        let idx = 0;
        heroCodeLine.textContent = "";
        typeTimer = setInterval(() => {
            idx += 2;
            heroCodeLine.textContent = text.slice(0, idx);
            if (idx >= text.length) {
                heroCodeLine.textContent = text;
                clearInterval(typeTimer);
            }
        }, 16);
    }

    function activateStackChip(chip) {
        const key = chip.dataset.stack || "python";
        const info = STACK_SNIPPETS[key];
        if (!info) return;

        activeStackKey = key;
        stackIndex = stackChips.indexOf(chip);
        stackChips.forEach(c => c.classList.toggle("active", c === chip));
        setAiMode(info.mode);

        if (wbPlotTitle) wbPlotTitle.textContent = info.plotTitle;
        if (wbPlotReadout) wbPlotReadout.textContent = info.readout;

        if (heroTerminal && heroCodeLine) {
            heroTerminal.classList.add("updating");
            setTimeout(() => {
                typeCodeLine(info.code);
                if (heroCodeOutput && info.out) {
                    heroCodeOutput.textContent = info.out;
                }
                heroTerminal.classList.remove("updating");
            }, 110);
        }
        renderWbPlot();
    }

    stackChips.forEach(chip => {
        chip.addEventListener("click", () => activateStackChip(chip));
    });

    if (termRunBtn && stackChips.length) {
        termRunBtn.addEventListener("click", () => {
            const next = stackChips[(stackIndex + 1) % stackChips.length];
            activateStackChip(next);
        });
    }

    if (intro) {
        intro.addEventListener("pointermove", event => {
            const rect = aiCanvasStage.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            pointerStage.x = x / (rect.width || 1);
            pointerStage.y = y / (rect.height || 1);
            pointerStage.inside = true;

            if (Math.random() < 0.28 && burstSparks.length < 70) {
                burstSparks.push({
                    x,
                    y,
                    vx: (Math.random() - 0.5) * 1.1,
                    vy: (Math.random() - 0.5) * 1.1,
                    size: 1.2 + Math.random() * 1.2,
                    life: 0.55,
                    alt: Math.random() > 0.5
                });
            }
        });

        intro.addEventListener("pointerleave", () => {
            pointerStage.inside = false;
        });

        intro.addEventListener("click", event => {
            if (event.target.closest("a, button, .hero-ai-console")) return;
            const rect = aiCanvasStage.getBoundingClientRect();
            spawnBurst(event.clientX - rect.left, event.clientY - rect.top, 20);
            pulses.forEach(p => {
                p.speed = 0.028 + Math.random() * 0.022;
            });
        });
    }

    window.addEventListener("resize", resizeAiCanvas);
    resizeAiCanvas();

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        renderAiFrame();
    } else {
        drawNeuralMode();
    }
}


/* ==========================================
   CHAPTER 17 — MAGNETIC CTAs & STAT COUNTERS
========================================== */

document.querySelectorAll(".btn-primary, .btn-outline, .contact-main-button").forEach(btn => {
    btn.addEventListener("pointermove", event => {
        const rect = btn.getBoundingClientRect();
        const mx = (event.clientX - rect.left - rect.width / 2) * 0.16;
        const my = (event.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.setProperty("--mag-x", `${mx.toFixed(1)}px`);
        btn.style.setProperty("--mag-y", `${my.toFixed(1)}px`);
    });
    btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--mag-x", "0px");
        btn.style.setProperty("--mag-y", "0px");
    });
});

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".hero-stats .stat strong").forEach(el => {
        const raw = el.textContent.trim();
        const match = raw.match(/^(\d+)(.*)$/);
        if (!match) return;
        const target = parseInt(match[1], 10);
        const suffix = match[2] || "";
        const pad = match[1].length > 1 && match[1].startsWith("0") ? match[1].length : 0;
        const start = target > 100 ? target - 45 : 0;
        const duration = 900;
        const t0 = performance.now();

        function tick(now) {
            const p = Math.min(1, (now - t0) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(start + (target - start) * eased);
            el.textContent = (pad ? String(val).padStart(pad, "0") : String(val)) + suffix;
            if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    });
}


/* ==========================================
   CHAPTER 18 — SMOOTH AMBIENT CURSOR AURA
========================================== */

const cursorAura = document.getElementById("cursorAura");

if (
    cursorAura &&
    window.matchMedia("(hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
    let targetX = -500;
    let targetY = -500;
    let curX = -500;
    let curY = -500;

    window.addEventListener("pointermove", event => {
        targetX = event.clientX;
        targetY = event.clientY;
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
        targetX = -500;
        targetY = -500;
    });

    function animateAura() {
        curX += (targetX - curX) * 0.14;
        curY += (targetY - curY) * 0.14;
        cursorAura.style.setProperty("--cx", `${curX.toFixed(1)}px`);
        cursorAura.style.setProperty("--cy", `${curY.toFixed(1)}px`);
        requestAnimationFrame(animateAura);
    }

    requestAnimationFrame(animateAura);
}


/* ==========================================
   CHAPTER 19 — INTERACTIVE TECHNICAL UNIVERSE
========================================== */

(function initSkillsUniverse() {
    const orbitCanvas = document.getElementById("skillsOrbitCanvas");
    const orbitCtx = orbitCanvas ? orbitCanvas.getContext("2d") : null;
    const inspEyebrow = document.getElementById("skillsInspEyebrow");
    const inspScore = document.getElementById("skillsInspScore");
    const inspTitle = document.getElementById("skillsInspTitle");
    const inspDesc = document.getElementById("skillsInspDesc");
    const radarPoly = document.getElementById("skillsRadarPoly");
    const radarDotsGroup = document.getElementById("skillsRadarDots");
    const toolTextEl = document.getElementById("skillsToolText");

    const domainPills = Array.from(document.querySelectorAll(".orbit-node-pill"));
    const skillCards = Array.from(document.querySelectorAll(".skills-grid .skill-card"));
    const skillChips = Array.from(document.querySelectorAll(".skills-grid .skill-chip"));
    const skillFilterBtns = Array.from(document.querySelectorAll("#skillFilterBar .filter-btn"));

    if (!orbitCanvas || !orbitCtx) return;

    const DOMAIN_DATA = {
        programming: {
            eyebrow: "01 / PROGRAMMING",
            score: "88% CORE",
            title: "Programming & Systems",
            desc: "Clean modular Python, interactive JavaScript interfaces, and structured PostgreSQL data pipelines.",
            toolDefault: "Python · Algorithms, EDA automation & ML backends",
            radar: [0.82, 0.94, 0.86, 0.72, 0.85],
            orbitIndex: 0,
            label: "Code",
            moons: ["Python", "JS", "SQL"]
        },
        data: {
            eyebrow: "02 / DATA & VIZ",
            score: "92% DATA",
            title: "Data Science & Visualization",
            desc: "Vectorized NumPy computations, Pandas feature wrangling, and publication-grade visual storytelling.",
            toolDefault: "NumPy · Vectorized N-D arrays, broadcasting & statistical transforms",
            radar: [0.88, 0.86, 0.92, 0.96, 0.78],
            orbitIndex: 1,
            label: "Data",
            moons: ["NumPy", "Pandas", "Seaborn"]
        },
        ml: {
            eyebrow: "03 / MODELS & DL",
            score: "89% ML/DL",
            title: "Machine Learning & Deep Learning",
            desc: "Supervised regression, ensemble optimization (Random Forest R² 0.9633), and neural convergence training.",
            toolDefault: "Scikit-learn · Cross-validated ensembles, tuning & generalization",
            radar: [0.92, 0.85, 0.90, 0.82, 0.84],
            orbitIndex: 2,
            label: "ML/DL",
            moons: ["Scikit", "RF", "NN"]
        },
        ai: {
            eyebrow: "04 / AGENTIC & GENAI",
            score: "84% GENAI",
            title: "Agentic & Generative AI",
            desc: "Multi-step autonomous AI workflows, LLM prompt orchestration, tool routing, and structured output pipelines.",
            toolDefault: "Agentic AI · Planner, RAG retrieval, SQL tool & verifier loops",
            radar: [0.85, 0.84, 0.88, 0.78, 0.90],
            orbitIndex: 3,
            label: "GenAI",
            moons: ["Agents", "LLM", "RAG"]
        }
    };

    const TOOL_NOTES = {
        "Python": "Python · Core language for ML pipelines, NumPy scripts & APIs",
        "JavaScript": "JavaScript · Interactive visualizations, canvas engines & UI systems",
        "PostgreSQL": "PostgreSQL · Relational modeling, indexing & analytical queries",
        "NumPy": "NumPy · Vectorized N-D arrays, linear algebra & FFT transformations",
        "Pandas": "Pandas · Feature engineering, joins, aggregations & data cleaning",
        "Matplotlib": "Matplotlib · Custom scientific curves, subplots & metric tracking",
        "Seaborn": "Seaborn · Statistical distributions, KDE plots & correlation heatmaps",
        "Scikit-learn": "Scikit-learn · Preprocessing pipelines, cross-validation & evaluation",
        "Random Forest": "Regression · Car Price Prediction ensemble with 0.9633 Test R²",
        "Deep Learning": "Deep Learning · Backpropagation, AdamW optimization & loss convergence",
        "Agentic AI": "Agentic AI · Autonomous Planner → Tool → Verifier execution graphs",
        "Generative AI": "Generative AI · Softmax token sampling, prompt engineering & synthesis",
        "LLM Pipelines": "LLM Pipelines · Context grounding, structured outputs & tool orchestration"
    };

    let activeDomain = "programming";
    let orbitT = 0;
    let oW = 480;
    let oH = 255;
    let planetPositions = [];
    let hoveredDomain = null;

    // Radar SVG geometry (center 120,108, max radius 78)
    const RADAR_CX = 120;
    const RADAR_CY = 108;
    const RADAR_R = 78;
    const RADAR_ANGLES = [-90, -18, 54, 126, 198].map(d => (d * Math.PI) / 180);

    function updateRadar(values) {
        if (!radarPoly || !radarDotsGroup) return;
        const pts = values.map((v, i) => {
            const x = RADAR_CX + Math.cos(RADAR_ANGLES[i]) * (RADAR_R * v);
            const y = RADAR_CY + Math.sin(RADAR_ANGLES[i]) * (RADAR_R * v);
            return { x, y };
        });
        radarPoly.setAttribute("points", pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "));
        const dots = radarDotsGroup.querySelectorAll("circle");
        dots.forEach((dot, i) => {
            if (pts[i]) {
                dot.setAttribute("cx", pts[i].x.toFixed(1));
                dot.setAttribute("cy", pts[i].y.toFixed(1));
            }
        });
    }

    function setActiveDomain(domain, customToolText) {
        const info = DOMAIN_DATA[domain];
        if (!info) return;
        activeDomain = domain;

        domainPills.forEach(p => p.classList.toggle("active", p.dataset.domain === domain));
        skillCards.forEach(c => c.classList.toggle("active-domain", c.dataset.domain === domain));

        if (inspEyebrow) inspEyebrow.textContent = info.eyebrow;
        if (inspScore) inspScore.textContent = info.score;
        if (inspTitle) inspTitle.textContent = info.title;
        if (inspDesc) inspDesc.textContent = info.desc;
        if (toolTextEl) toolTextEl.textContent = customToolText || info.toolDefault;
        updateRadar(info.radar);
    }

    function resizeOrbitCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        oW = orbitCanvas.clientWidth || 480;
        oH = orbitCanvas.clientHeight || 255;
        orbitCanvas.width = Math.round(oW * dpr);
        orbitCanvas.height = Math.round(oH * dpr);
        orbitCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function renderOrbit() {
        orbitCtx.clearRect(0, 0, oW, oH);
        const cx = oW * 0.5;
        const cy = oH * 0.52;
        const baseR = Math.min(oW * 0.44, oH * 0.88);
        const domains = ["programming", "data", "ml", "ai"];
        planetPositions = [];

        // Subtle background halo
        const bgGrad = orbitCtx.createRadialGradient(cx, cy, 8, cx, cy, baseR);
        bgGrad.addColorStop(0, `rgba(${activeAccentRgb}, 0.16)`);
        bgGrad.addColorStop(0.55, `rgba(${activeAccent2Rgb}, 0.05)`);
        bgGrad.addColorStop(1, "transparent");
        orbitCtx.fillStyle = bgGrad;
        orbitCtx.beginPath();
        orbitCtx.arc(cx, cy, baseR, 0, Math.PI * 2);
        orbitCtx.fill();

        domains.forEach((key, i) => {
            const info = DOMAIN_DATA[key];
            const isSel = activeDomain === key;
            const isHov = hoveredDomain === key;
            const rx = baseR * (0.36 + i * 0.21);
            const ry = rx * 0.56;

            // Orbit ellipse
            orbitCtx.beginPath();
            orbitCtx.strokeStyle = isSel
                ? `rgba(${activeAccentRgb}, 0.55)`
                : `rgba(${activeAccentRgb}, 0.15)`;
            orbitCtx.lineWidth = isSel ? 1.6 : 1;
            if (!isSel) orbitCtx.setLineDash([4, 5]);
            orbitCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
            orbitCtx.stroke();
            orbitCtx.setLineDash([]);

            // Planet position
            const speed = 0.28 - i * 0.038;
            const ang = orbitT * speed + i * 1.55;
            const px = cx + Math.cos(ang) * rx;
            const py = cy + Math.sin(ang) * ry;
            planetPositions.push({ key, x: px, y: py });

            // Synaptic link to center when active or hovered
            if (isSel || isHov) {
                orbitCtx.beginPath();
                orbitCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.55)`;
                orbitCtx.lineWidth = 1.4;
                orbitCtx.moveTo(cx, cy);
                orbitCtx.lineTo(px, py);
                orbitCtx.stroke();

                const pulseU = (orbitT * 0.9) % 1;
                const bx = cx + (px - cx) * pulseU;
                const by = cy + (py - cy) * pulseU;
                orbitCtx.beginPath();
                orbitCtx.fillStyle = "#ffffff";
                orbitCtx.arc(bx, by, 2.5, 0, Math.PI * 2);
                orbitCtx.fill();
            }

            // Tiny tool moons around active planet
            if (isSel) {
                info.moons.forEach((m, mi) => {
                    const ma = orbitT * 1.5 + (mi * Math.PI * 2) / 3;
                    const mx = px + Math.cos(ma) * 20;
                    const my = py + Math.sin(ma) * 12;
                    orbitCtx.beginPath();
                    orbitCtx.fillStyle = `rgba(${activeAccent2Rgb}, 0.9)`;
                    orbitCtx.arc(mx, my, 2.3, 0, Math.PI * 2);
                    orbitCtx.fill();
                });
            }

            // Planet node
            const r = isSel ? 12 : isHov ? 10.5 : 8.5;
            if (isSel || isHov) {
                orbitCtx.beginPath();
                orbitCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.45)`;
                orbitCtx.lineWidth = 1.5;
                orbitCtx.arc(px, py, r + 5, 0, Math.PI * 2);
                orbitCtx.stroke();
            }

            orbitCtx.beginPath();
            orbitCtx.fillStyle = isSel
                ? `rgba(${activeAccentRgb}, 0.98)`
                : `rgba(${activeAccent2Rgb}, 0.72)`;
            orbitCtx.shadowBlur = isSel ? 16 : 6;
            orbitCtx.shadowColor = `rgba(${activeAccentRgb}, 0.85)`;
            orbitCtx.arc(px, py, r, 0, Math.PI * 2);
            orbitCtx.fill();
            orbitCtx.shadowBlur = 0;

            orbitCtx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
            orbitCtx.fillStyle = isSel ? "#ffffff" : `rgba(${activeAccentRgb}, 0.82)`;
            orbitCtx.textAlign = "center";
            orbitCtx.fillText(info.label, px, py - r - 7);
        });

        // Central AI Core
        orbitCtx.beginPath();
        orbitCtx.fillStyle = `rgba(${activeAccentRgb}, 0.22)`;
        orbitCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.9)`;
        orbitCtx.lineWidth = 1.8;
        orbitCtx.arc(cx, cy, 20, 0, Math.PI * 2);
        orbitCtx.fill();
        orbitCtx.stroke();

        orbitCtx.font = "700 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        orbitCtx.fillStyle = "#ffffff";
        orbitCtx.textAlign = "center";
        orbitCtx.fillText("STACK", cx, cy + 3);

        orbitT += 0.016;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            requestAnimationFrame(renderOrbit);
        }
    }

    orbitCanvas.addEventListener("pointermove", event => {
        const rect = orbitCanvas.getBoundingClientRect();
        const mx = event.clientX - rect.left;
        const my = event.clientY - rect.top;
        const hit = planetPositions.find(p => Math.hypot(p.x - mx, p.y - my) < 22);
        hoveredDomain = hit ? hit.key : null;
        orbitCanvas.style.cursor = hit ? "pointer" : "default";
    });

    orbitCanvas.addEventListener("pointerleave", () => {
        hoveredDomain = null;
    });

    orbitCanvas.addEventListener("click", event => {
        const rect = orbitCanvas.getBoundingClientRect();
        const mx = event.clientX - rect.left;
        const my = event.clientY - rect.top;
        const hit = planetPositions.find(p => Math.hypot(p.x - mx, p.y - my) < 24);
        if (hit) setActiveDomain(hit.key);
    });

    domainPills.forEach(pill => {
        pill.addEventListener("click", () => {
            setActiveDomain(pill.dataset.domain || "programming");
        });
    });

    skillCards.forEach(card => {
        card.addEventListener("click", () => {
            const dom = card.dataset.domain;
            if (dom) setActiveDomain(dom);
        });
        card.addEventListener("pointermove", event => {
            const r = card.getBoundingClientRect();
            const nx = (event.clientX - r.left) / (r.width || 1) - 0.5;
            const ny = (event.clientY - r.top) / (r.height || 1) - 0.5;
            card.style.setProperty("--sk-rx", `${(-ny * 5.5).toFixed(2)}deg`);
            card.style.setProperty("--sk-ry", `${(nx * 5.5).toFixed(2)}deg`);
        });
        card.addEventListener("pointerleave", () => {
            card.style.setProperty("--sk-rx", "0deg");
            card.style.setProperty("--sk-ry", "0deg");
        });
    });

    skillChips.forEach(chip => {
        chip.addEventListener("click", event => {
            event.stopPropagation();
            skillChips.forEach(c => c.classList.toggle("active", c === chip));
            const tool = chip.dataset.tool;
            const dom = chip.dataset.domain || "programming";
            setActiveDomain(dom, TOOL_NOTES[tool] || `${tool} · Applied in Prem's ML & AI projects`);
        });
    });

    skillFilterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const f = btn.dataset.filter;
            if (f && DOMAIN_DATA[f]) setActiveDomain(f);
        });
    });

    window.addEventListener("resize", resizeOrbitCanvas);
    resizeOrbitCanvas();
    setActiveDomain("programming");
    renderOrbit();
})();


/* ==========================================
   CHAPTER 20 — PROJECTS LIVE ML LAB CANVASES
========================================== */

(function initProjectLiveLab() {
    const carCanvas = document.getElementById("projCarCanvas");
    const mediCanvas = document.getElementById("projMediCanvas");
    const predCanvas = document.getElementById("projPredCanvas");

    const cardCarAge = document.getElementById("cardCarAge");
    const cardCarAgeVal = document.getElementById("cardCarAgeVal");
    const cardCarEst = document.getElementById("cardCarEst");
    const mediHorizonLabel = document.getElementById("mediHorizonLabel");
    const predVizMetric = document.getElementById("predVizMetric");
    const horizonPills = Array.from(document.querySelectorAll(".horizon-pill"));

    let carAge = cardCarAge ? Number(cardCarAge.value) : 3;
    let mediHorizon = "30D";
    let labT = 0;

    // Helper for DPR sizing
    function prepCanvas(canvas) {
        if (!canvas) return null;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.clientWidth || 280;
        const h = canvas.clientHeight || 88;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
        }
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { ctx, w, h };
    }

    const CAR_PTS = [
        [1, 8.8], [2, 8.1], [3, 7.2], [4, 6.4], [5, 5.7], [6, 5.0],
        [7, 4.4], [8, 3.8], [9, 3.3], [10, 2.8], [11, 2.3], [12, 1.9]
    ];

    function carEstLakhs(age) {
        return Math.max(1.5, 9.2 - age * 0.62 - Math.pow(age, 1.15) * 0.04);
    }

    function drawCarLab() {
        const prep = prepCanvas(carCanvas);
        if (!prep) return;
        const { ctx, w, h } = prep;
        const pad = { l: 10, r: 10, t: 10, b: 14 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;

        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = `rgba(${activeAccentRgb}, 0.1)`;
        ctx.lineWidth = 1;
        [0.33, 0.66, 1].forEach(f => {
            ctx.beginPath();
            ctx.moveTo(pad.l, pad.t + ph * f);
            ctx.lineTo(pad.l + pw, pad.t + ph * f);
            ctx.stroke();
        });

        // Regression curve (Age 1 -> 12)
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
            const age = 1 + (i / 40) * 11;
            const px = pad.l + ((age - 1) / 11) * pw;
            const py = pad.t + ph - ((carEstLakhs(age) - 1) / 8.5) * ph;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(${activeAccentRgb}, 0.95)`;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Sample points
        CAR_PTS.forEach(([age, val]) => {
            const px = pad.l + ((age - 1) / 11) * pw;
            const py = pad.t + ph - ((val - 1) / 8.5) * ph;
            ctx.beginPath();
            ctx.fillStyle = `rgba(${activeAccent2Rgb}, 0.72)`;
            ctx.arc(px, py, 2.3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Active slider prediction dot
        const curYVal = carEstLakhs(carAge);
        const cx = pad.l + ((carAge - 1) / 11) * pw;
        const cy = pad.t + ph - ((curYVal - 1) / 8.5) * ph;

        ctx.beginPath();
        ctx.strokeStyle = `rgba(255, 255, 255, 0.35)`;
        ctx.setLineDash([3, 3]);
        ctx.moveTo(cx, pad.t);
        ctx.lineTo(cx, pad.t + ph);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(${activeAccentRgb}, 1)`;
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    function drawMediLab() {
        const prep = prepCanvas(mediCanvas);
        if (!prep) return;
        const { ctx, w, h } = prep;
        const pad = { l: 8, r: 8, t: 10, b: 10 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;
        const freq = mediHorizon === "7D" ? 7 : mediHorizon === "90D" ? 15 : 10;
        const amp = mediHorizon === "90D" ? 0.16 : 0.12;
        const split = 0.56;

        ctx.clearRect(0, 0, w, h);
        const fn = nx => 0.54 - 0.18 * nx - Math.sin(nx * freq + labT * 0.9) * amp;

        // Confidence cone
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
            const nx = split + (i / 24) * (1 - split);
            const spread = (i / 24) * 0.18;
            const px = pad.l + nx * pw;
            const py = pad.t + (fn(nx) - spread) * ph;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        for (let i = 24; i >= 0; i--) {
            const nx = split + (i / 24) * (1 - split);
            const spread = (i / 24) * 0.18;
            ctx.lineTo(pad.l + nx * pw, pad.t + (fn(nx) + spread) * ph);
        }
        ctx.closePath();
        ctx.fillStyle = `rgba(${activeAccent2Rgb}, 0.2)`;
        ctx.fill();

        // History line
        ctx.beginPath();
        for (let i = 0; i <= 28; i++) {
            const nx = (i / 28) * split;
            const px = pad.l + nx * pw;
            const py = pad.t + fn(nx) * ph;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(${activeAccentRgb}, 0.95)`;
        ctx.lineWidth = 2.1;
        ctx.stroke();

        // Forecast dashed line
        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        for (let i = 0; i <= 22; i++) {
            const nx = split + (i / 22) * (1 - split);
            const px = pad.l + nx * pw;
            const py = pad.t + fn(nx) * ph;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.95)`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);
    }

    const PRED_CLASS_A = [[0.14, 0.72], [0.22, 0.64], [0.28, 0.80], [0.35, 0.56], [0.42, 0.74], [0.18, 0.48], [0.48, 0.68]];
    const PRED_CLASS_B = [[0.56, 0.34], [0.64, 0.24], [0.72, 0.42], [0.78, 0.22], [0.85, 0.32], [0.68, 0.16], [0.88, 0.18]];

    function drawPredLab() {
        const prep = prepCanvas(predCanvas);
        if (!prep) return;
        const { ctx, w, h } = prep;
        const pad = { l: 8, r: 8, t: 8, b: 8 };
        const pw = w - pad.l - pad.r;
        const ph = h - pad.t - pad.b;

        ctx.clearRect(0, 0, w, h);

        // Decision boundary curve
        ctx.beginPath();
        for (let i = 0; i <= 30; i++) {
            const nx = i / 30;
            const ny = 0.85 - nx * 0.72 + Math.sin(nx * 5 + labT) * 0.04;
            const px = pad.l + nx * pw;
            const py = pad.t + ny * ph;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(${activeAccentRgb}, 0.85)`;
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.setLineDash([]);

        PRED_CLASS_A.forEach(([nx, ny], i) => {
            const pulse = 3 + 0.6 * Math.sin(labT * 2.2 + i);
            ctx.beginPath();
            ctx.fillStyle = `rgba(${activeAccentRgb}, 0.9)`;
            ctx.arc(pad.l + nx * pw, pad.t + ny * ph, pulse, 0, Math.PI * 2);
            ctx.fill();
        });

        PRED_CLASS_B.forEach(([nx, ny], i) => {
            const pulse = 3 + 0.6 * Math.cos(labT * 2.2 + i);
            ctx.beginPath();
            ctx.fillStyle = `rgba(${activeAccent2Rgb}, 0.9)`;
            ctx.arc(pad.l + nx * pw, pad.t + ny * ph, pulse, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function updateCarInline() {
        if (!cardCarAge) return;
        carAge = Number(cardCarAge.value);
        if (cardCarAgeVal) cardCarAgeVal.textContent = `${carAge} ${carAge === 1 ? "yr" : "yrs"}`;
        if (cardCarEst) cardCarEst.textContent = `Est: ₹${carEstLakhs(carAge).toFixed(2)}L`;
        drawCarLab();
    }

    if (cardCarAge) {
        cardCarAge.addEventListener("input", updateCarInline);
        updateCarInline();
    }

    horizonPills.forEach(pill => {
        pill.addEventListener("click", () => {
            mediHorizon = pill.dataset.horizon || "30D";
            horizonPills.forEach(p => p.classList.toggle("active", p === pill));
            if (mediHorizonLabel) mediHorizonLabel.textContent = `HORIZON: ${mediHorizon} DEMAND`;
            drawMediLab();
        });
    });

    // Subtle 3D tilt on Project Cards
    document.querySelectorAll(".projects-grid .project-card").forEach(card => {
        card.addEventListener("pointermove", event => {
            const r = card.getBoundingClientRect();
            const nx = (event.clientX - r.left) / (r.width || 1) - 0.5;
            const ny = (event.clientY - r.top) / (r.height || 1) - 0.5;
            card.style.setProperty("--pj-rx", `${(-ny * 3.5).toFixed(2)}deg`);
            card.style.setProperty("--pj-ry", `${(nx * 3.5).toFixed(2)}deg`);
        });
        card.addEventListener("pointerleave", () => {
            card.style.setProperty("--pj-rx", "0deg");
            card.style.setProperty("--pj-ry", "0deg");
        });
    });

    if (predCanvas && predVizMetric) {
        predCanvas.addEventListener("pointermove", e => {
            const r = predCanvas.getBoundingClientRect();
            const nx = Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1)));
            const thr = (0.3 + nx * 0.5).toFixed(2);
            const acc = (91.5 + Math.sin(nx * Math.PI) * 3.4).toFixed(1);
            predVizMetric.textContent = `THR ${thr} · ACC ${acc}%`;
        });
        predCanvas.addEventListener("pointerleave", () => {
            predVizMetric.textContent = "ACC 94.2% · F1 0.93";
        });
    }

    function tickProjectLab() {
        drawCarLab();
        drawMediLab();
        drawPredLab();
        labT += 0.02;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            requestAnimationFrame(tickProjectLab);
        }
    }

    tickProjectLab();
})();


/* ==========================================
   CHAPTER 21 — EXPERIENCE ARCHITECTURE LAB
========================================== */

(function initExperienceLab() {
    const expCard = document.getElementById("expSuperSevaCard");
    const archCanvas = document.getElementById("expArchCanvas");
    const archCtx = archCanvas ? archCanvas.getContext("2d") : null;
    const detailTitle = document.getElementById("expDetailTitle");
    const detailDesc = document.getElementById("expDetailDesc");
    const archBadge = document.getElementById("expArchBadge");
    const trackBtns = Array.from(document.querySelectorAll(".exp-track-btn"));

    if (!archCanvas || !archCtx) return;

    const EXP_TRACKS = {
        backend: {
            badge: "API PIPELINE",
            title: "Node.js & Express.js Service Layer",
            desc: "Designing modular REST endpoints, request validation, and clean service-controller workflows for scalable web applications.",
            focusNodes: ["client", "api"]
        },
        database: {
            badge: "RELATIONAL SQL",
            title: "PostgreSQL Schema & Query Workflows",
            desc: "Structuring relational tables, parameterized queries, and indexed lookups to keep application records reliable and fast.",
            focusNodes: ["api", "db"]
        },
        ai: {
            badge: "AI AUTOMATION",
            title: "AI Integration & Smart Workflows",
            desc: "Connecting backend APIs with AI endpoints and structured data pipelines to automate intelligent application responses.",
            focusNodes: ["api", "ai"]
        }
    };

    let activeTrack = "backend";
    let expT = 0;
    let aW = 360;
    let aH = 185;
    let nodeHits = [];

    function setTrack(key) {
        const info = EXP_TRACKS[key];
        if (!info) return;
        activeTrack = key;
        trackBtns.forEach(b => {
            const on = b.dataset.expTrack === key;
            b.classList.toggle("active", on);
            b.setAttribute("aria-selected", String(on));
        });
        if (detailTitle) detailTitle.textContent = info.title;
        if (detailDesc) detailDesc.textContent = info.desc;
        if (archBadge) archBadge.textContent = info.badge;
    }

    function resizeArch() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        aW = archCanvas.clientWidth || 360;
        aH = archCanvas.clientHeight || 185;
        archCanvas.width = Math.round(aW * dpr);
        archCanvas.height = Math.round(aH * dpr);
        archCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawArch() {
        archCtx.clearRect(0, 0, aW, aH);
        const focus = EXP_TRACKS[activeTrack].focusNodes;

        const nodes = [
            { id: "client", track: "backend", label: "Web UI", sub: "Client", x: aW * 0.16, y: aH * 0.5 },
            { id: "api", track: "backend", label: "Node/Express", sub: "REST API", x: aW * 0.48, y: aH * 0.5 },
            { id: "db", track: "database", label: "PostgreSQL", sub: "SQL Store", x: aW * 0.82, y: aH * 0.27 },
            { id: "ai", track: "ai", label: "AI Engine", sub: "Model API", x: aW * 0.82, y: aH * 0.75 }
        ];
        nodeHits = nodes;

        const edges = [
            { from: 0, to: 1, key: "backend" },
            { from: 1, to: 2, key: "database" },
            { from: 1, to: 3, key: "ai" }
        ];

        // Draw links + animated flowing packet
        edges.forEach((edge, ei) => {
            const n1 = nodes[edge.from];
            const n2 = nodes[edge.to];
            const isMain = edge.key === activeTrack;

            archCtx.beginPath();
            archCtx.strokeStyle = isMain
                ? `rgba(${activeAccentRgb}, 0.82)`
                : `rgba(${activeAccentRgb}, 0.22)`;
            archCtx.lineWidth = isMain ? 2.2 : 1.3;
            archCtx.moveTo(n1.x, n1.y);
            archCtx.lineTo(n2.x, n2.y);
            archCtx.stroke();

            const u = (expT * 0.55 + ei * 0.3) % 1;
            const px = n1.x + (n2.x - n1.x) * u;
            const py = n1.y + (n2.y - n1.y) * u;
            archCtx.beginPath();
            archCtx.fillStyle = isMain ? "#ffffff" : `rgba(${activeAccent2Rgb}, 0.7)`;
            if (isMain) {
                archCtx.shadowBlur = 10;
                archCtx.shadowColor = `rgba(${activeAccentRgb}, 1)`;
            }
            archCtx.arc(px, py, isMain ? 3.5 : 2.2, 0, Math.PI * 2);
            archCtx.fill();
            archCtx.shadowBlur = 0;
        });

        // Draw nodes
        nodes.forEach(n => {
            const active = focus.includes(n.id);
            const r = active ? 20 : 16;

            if (active) {
                archCtx.beginPath();
                archCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.45)`;
                archCtx.lineWidth = 1.5;
                archCtx.arc(n.x, n.y, r + 5 + Math.sin(expT * 3) * 1.5, 0, Math.PI * 2);
                archCtx.stroke();
            }

            archCtx.beginPath();
            archCtx.fillStyle = active
                ? `rgba(${activeAccentRgb}, 0.25)`
                : `rgba(${activeAccentRgb}, 0.08)`;
            archCtx.strokeStyle = active
                ? `rgba(${activeAccentRgb}, 0.95)`
                : `rgba(${activeAccentRgb}, 0.35)`;
            archCtx.lineWidth = 1.6;
            archCtx.arc(n.x, n.y, r, 0, Math.PI * 2);
            archCtx.fill();
            archCtx.stroke();

            archCtx.font = "700 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
            archCtx.fillStyle = active ? "#ffffff" : `rgba(${activeAccentRgb}, 0.85)`;
            archCtx.textAlign = "center";
            archCtx.fillText(n.label, n.x, n.y - 1);

            archCtx.font = "500 8px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
            archCtx.fillStyle = `rgba(${activeAccent2Rgb}, 0.9)`;
            archCtx.fillText(n.sub, n.x, n.y + 10);
        });

        expT += 0.018;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            requestAnimationFrame(drawArch);
        }
    }

    archCanvas.addEventListener("click", event => {
        const rect = archCanvas.getBoundingClientRect();
        const mx = event.clientX - rect.left;
        const my = event.clientY - rect.top;
        const hit = nodeHits.find(n => Math.hypot(n.x - mx, n.y - my) < 28);
        if (hit) setTrack(hit.track);
    });

    trackBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            setTrack(btn.dataset.expTrack || "backend");
        });
    });

    if (expCard) {
        expCard.addEventListener("pointermove", event => {
            const r = expCard.getBoundingClientRect();
            const nx = (event.clientX - r.left) / (r.width || 1) - 0.5;
            const ny = (event.clientY - r.top) / (r.height || 1) - 0.5;
            expCard.style.setProperty("--ex-rx", `${(-ny * 3).toFixed(2)}deg`);
            expCard.style.setProperty("--ex-ry", `${(nx * 3).toFixed(2)}deg`);
        });
        expCard.addEventListener("pointerleave", () => {
            expCard.style.setProperty("--ex-rx", "0deg");
            expCard.style.setProperty("--ex-ry", "0deg");
        });
    }

    window.addEventListener("resize", resizeArch);
    resizeArch();
    setTrack("backend");
    drawArch();
})();


/* ==========================================
   CHAPTER 22 — EDUCATION TRAJECTORY CANVAS
========================================== */

(function initEducationTrajectory() {
    const trajCanvas = document.getElementById("eduTrajectoryCanvas");
    const trajCtx = trajCanvas ? trajCanvas.getContext("2d") : null;
    const statusEl = document.getElementById("eduFocusStatus");
    const titleEl = document.getElementById("eduFocusTitle");
    const instEl = document.getElementById("eduFocusInst");
    const stepBtns = Array.from(document.querySelectorAll(".edu-step-btn"));
    const eduCards = Array.from(document.querySelectorAll(".education-grid .education-card"));

    if (!trajCanvas || !trajCtx) return;

    const EDU_MILESTONES = [
        {
            key: "tenth",
            short: "10th",
            nx: 0.12,
            ny: 0.78,
            status: "COMPLETED · FOUNDATION",
            title: "Secondary Education (10th Std)",
            inst: "Saraswati Sishu Vidya Mandir · Barganda, Giridih, Jharkhand"
        },
        {
            key: "twelfth",
            short: "12th",
            nx: 0.36,
            ny: 0.60,
            status: "COMPLETED · HIGHER SECONDARY",
            title: "Senior Secondary Education (12th Std)",
            inst: "Subash Public School · Giridih, Jharkhand"
        },
        {
            key: "training",
            short: "Python '25",
            nx: 0.63,
            ny: 0.42,
            status: "CERTIFIED · JUNE — AUG 2025",
            title: "Python Programming Training",
            inst: "Jharkhand STSE Association — GGSESTC Bokaro"
        },
        {
            key: "btech",
            short: "B.Tech '27",
            nx: 0.88,
            ny: 0.22,
            status: "PURSUING · CLASS OF 2027",
            title: "B.Tech — Computer Science",
            inst: "Guru Gobind Singh Educational Societies Technical Campus · Bokaro, Jharkhand"
        }
    ];

    let activeEdu = "btech";
    let eW = 420;
    let eH = 145;
    let eduT = 0;
    let nodeCoords = [];

    function selectEdu(key) {
        const item = EDU_MILESTONES.find(m => m.key === key);
        if (!item) return;
        activeEdu = key;

        stepBtns.forEach(b => {
            const on = b.dataset.edu === key;
            b.classList.toggle("active", on);
            b.setAttribute("aria-selected", String(on));
        });
        eduCards.forEach(c => c.classList.toggle("active-edu", c.dataset.edu === key));

        if (statusEl) statusEl.textContent = item.status;
        if (titleEl) titleEl.textContent = item.title;
        if (instEl) instEl.textContent = item.inst;
    }

    function resizeTraj() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        eW = trajCanvas.clientWidth || 420;
        eH = trajCanvas.clientHeight || 145;
        trajCanvas.width = Math.round(eW * dpr);
        trajCanvas.height = Math.round(eH * dpr);
        trajCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawTraj() {
        trajCtx.clearRect(0, 0, eW, eH);

        // Subtle horizontal baseline grid
        trajCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.08)`;
        trajCtx.lineWidth = 1;
        [0.25, 0.5, 0.75].forEach(f => {
            trajCtx.beginPath();
            trajCtx.moveTo(12, eH * f);
            trajCtx.lineTo(eW - 12, eH * f);
            trajCtx.stroke();
        });

        nodeCoords = EDU_MILESTONES.map(m => ({
            ...m,
            x: m.nx * eW,
            y: m.ny * eH
        }));

        // Gradient fill under trajectory curve
        const areaGrad = trajCtx.createLinearGradient(0, 0, 0, eH);
        areaGrad.addColorStop(0, `rgba(${activeAccentRgb}, 0.25)`);
        areaGrad.addColorStop(1, "transparent");

        trajCtx.beginPath();
        nodeCoords.forEach((p, i) => {
            if (i === 0) trajCtx.moveTo(p.x, p.y);
            else {
                const prev = nodeCoords[i - 1];
                const cx = (prev.x + p.x) * 0.5;
                trajCtx.bezierCurveTo(cx, prev.y, cx, p.y, p.x, p.y);
            }
        });
        trajCtx.lineTo(nodeCoords[nodeCoords.length - 1].x, eH);
        trajCtx.lineTo(nodeCoords[0].x, eH);
        trajCtx.closePath();
        trajCtx.fillStyle = areaGrad;
        trajCtx.fill();

        // Main smooth ascent curve
        trajCtx.beginPath();
        nodeCoords.forEach((p, i) => {
            if (i === 0) trajCtx.moveTo(p.x, p.y);
            else {
                const prev = nodeCoords[i - 1];
                const cx = (prev.x + p.x) * 0.5;
                trajCtx.bezierCurveTo(cx, prev.y, cx, p.y, p.x, p.y);
            }
        });
        trajCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.92)`;
        trajCtx.lineWidth = 2.4;
        trajCtx.stroke();

        // Moving spark along segments
        const segPhase = (eduT * 0.35) % (nodeCoords.length - 1);
        const segIdx = Math.floor(segPhase);
        const u = segPhase - segIdx;
        const p0 = nodeCoords[segIdx];
        const p1 = nodeCoords[segIdx + 1];
        if (p0 && p1) {
            const cx = (p0.x + p1.x) * 0.5;
            const inv = 1 - u;
            const sx = inv * inv * inv * p0.x + 3 * inv * inv * u * cx + 3 * inv * u * u * cx + u * u * u * p1.x;
            const sy = inv * inv * inv * p0.y + 3 * inv * inv * u * p0.y + 3 * inv * u * u * p1.y + u * u * u * p1.y;
            trajCtx.beginPath();
            trajCtx.fillStyle = "#ffffff";
            trajCtx.shadowBlur = 12;
            trajCtx.shadowColor = `rgba(${activeAccent2Rgb}, 1)`;
            trajCtx.arc(sx, sy, 3.6, 0, Math.PI * 2);
            trajCtx.fill();
            trajCtx.shadowBlur = 0;
        }

        // Draw milestone nodes
        nodeCoords.forEach(p => {
            const active = p.key === activeEdu;
            const r = active ? 8 : 5.5;

            if (active) {
                trajCtx.beginPath();
                trajCtx.strokeStyle = `rgba(${activeAccent2Rgb}, 0.5)`;
                trajCtx.lineWidth = 1.5;
                trajCtx.arc(p.x, p.y, r + 5 + Math.sin(eduT * 3.2) * 1.4, 0, Math.PI * 2);
                trajCtx.stroke();
            }

            trajCtx.beginPath();
            trajCtx.fillStyle = active ? "#ffffff" : `rgba(${activeAccent2Rgb}, 0.9)`;
            trajCtx.strokeStyle = `rgba(${activeAccentRgb}, 0.95)`;
            trajCtx.lineWidth = 2;
            trajCtx.arc(p.x, p.y, r, 0, Math.PI * 2);
            trajCtx.fill();
            trajCtx.stroke();

            trajCtx.font = "700 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
            trajCtx.fillStyle = active ? "#ffffff" : `rgba(${activeAccentRgb}, 0.8)`;
            trajCtx.textAlign = "center";
            trajCtx.fillText(p.short, p.x, p.y + 20);
        });

        eduT += 0.018;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            requestAnimationFrame(drawTraj);
        }
    }

    trajCanvas.addEventListener("click", event => {
        const rect = trajCanvas.getBoundingClientRect();
        const mx = event.clientX - rect.left;
        const my = event.clientY - rect.top;
        const hit = nodeCoords.find(p => Math.hypot(p.x - mx, p.y - my) < 26);
        if (hit) selectEdu(hit.key);
    });

    stepBtns.forEach(btn => {
        btn.addEventListener("click", () => selectEdu(btn.dataset.edu || "btech"));
    });

    eduCards.forEach(card => {
        card.addEventListener("click", () => {
            if (card.dataset.edu) selectEdu(card.dataset.edu);
        });
        card.addEventListener("pointermove", event => {
            const r = card.getBoundingClientRect();
            const nx = (event.clientX - r.left) / (r.width || 1) - 0.5;
            const ny = (event.clientY - r.top) / (r.height || 1) - 0.5;
            card.style.setProperty("--ed-rx", `${(-ny * 4.5).toFixed(2)}deg`);
            card.style.setProperty("--ed-ry", `${(nx * 4.5).toFixed(2)}deg`);
        });
        card.addEventListener("pointerleave", () => {
            card.style.setProperty("--ed-rx", "0deg");
            card.style.setProperty("--ed-ry", "0deg");
        });
    });

    window.addEventListener("resize", resizeTraj);
    resizeTraj();
    selectEdu("btech");
    drawTraj();
})();


/* ==========================================
   CHAPTER 23 — CONTACT SIGNAL HUB & DISPATCH
========================================== */

(function initContactSignalHub() {
    const contactSec = document.getElementById("contact");
    const sigCanvas = document.getElementById("contactSignalCanvas");
    const sigCtx = sigCanvas ? sigCanvas.getContext("2d") : null;
    const istEl = document.getElementById("contactIstTime");

    const composer = document.getElementById("contactComposer");
    const nameIn = document.getElementById("msgSenderName");
    const subjIn = document.getElementById("msgTopicSubject");
    const bodyIn = document.getElementById("msgBodyText");
    const copyDraftBtn = document.getElementById("copyDraftBtn");
    const intentChips = Array.from(document.querySelectorAll(".intent-chip"));

    // 1. Live IST Clock Pill
    function updateIstClock() {
        if (!istEl) return;
        try {
            const fmt = new Intl.DateTimeFormat("en-IN", {
                timeZone: "Asia/Kolkata",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true
            }).format(new Date());
            istEl.textContent = `IST ${fmt.toUpperCase()} · INDIA`;
        } catch (err) {
            istEl.textContent = "IST · INDIA · ONLINE";
        }
    }
    updateIstClock();
    setInterval(updateIstClock, 30000);

    // 2. Intent Topic Switcher
    intentChips.forEach(chip => {
        chip.addEventListener("click", () => {
            intentChips.forEach(c => c.classList.toggle("active", c === chip));
            if (subjIn && chip.dataset.intent) {
                subjIn.value = chip.dataset.intent;
            }
        });
    });

    // 3. Ambient Signal Radar Canvas
    let sW = 900;
    let sH = 600;
    let sigT = 0;
    const ripples = [];

    function triggerSignalRipple() {
        ripples.push({ r: 20, alpha: 0.7 });
    }

    if (sigCanvas && sigCtx && contactSec) {
        function resizeSig() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            sW = contactSec.clientWidth || 900;
            sH = contactSec.clientHeight || 600;
            sigCanvas.width = Math.round(sW * dpr);
            sigCanvas.height = Math.round(sH * dpr);
            sigCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function renderSig() {
            sigCtx.clearRect(0, 0, sW, sH);
            const cx = sW * 0.5;
            const cy = sH * 0.28;
            const maxR = Math.max(sW, sH) * 0.45;

            // Subtle breathing radar rings
            for (let i = 0; i < 4; i++) {
                const phase = ((sigT * 0.16 + i * 0.25) % 1);
                const r = phase * maxR;
                const alpha = (1 - phase) * 0.14;
                sigCtx.beginPath();
                sigCtx.strokeStyle = `rgba(${activeAccentRgb}, ${alpha})`;
                sigCtx.lineWidth = 1.2;
                sigCtx.arc(cx, cy, r, 0, Math.PI * 2);
                sigCtx.stroke();
            }

            // Orbiting ambient nodes
            for (let i = 0; i < 6; i++) {
                const ang = sigT * 0.2 + (i * Math.PI) / 3;
                const rx = 180 + (i % 2) * 90;
                const ry = 85 + (i % 3) * 35;
                const px = cx + Math.cos(ang) * rx;
                const py = cy + Math.sin(ang) * ry;
                sigCtx.beginPath();
                sigCtx.fillStyle = i % 2 === 0
                    ? `rgba(${activeAccentRgb}, 0.35)`
                    : `rgba(${activeAccent2Rgb}, 0.35)`;
                sigCtx.arc(px, py, 2.2, 0, Math.PI * 2);
                sigCtx.fill();
            }

            // Dispatch ripples
            for (let i = ripples.length - 1; i >= 0; i--) {
                const rp = ripples[i];
                rp.r += 7;
                rp.alpha *= 0.95;
                sigCtx.beginPath();
                sigCtx.strokeStyle = `rgba(${activeAccent2Rgb}, ${rp.alpha})`;
                sigCtx.lineWidth = 2;
                sigCtx.arc(cx, cy, rp.r, 0, Math.PI * 2);
                sigCtx.stroke();
                if (rp.alpha < 0.03) ripples.splice(i, 1);
            }

            sigT += 0.016;
            if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                requestAnimationFrame(renderSig);
            }
        }

        window.addEventListener("resize", resizeSig);
        resizeSig();
        renderSig();
    }

    // 4. Quick Dispatch Composer Submit + Copy Draft
    if (composer) {
        composer.addEventListener("submit", event => {
            event.preventDefault();
            const sender = (nameIn ? nameIn.value.trim() : "") || "Visitor";
            const subject = (subjIn ? subjIn.value.trim() : "") || "Let's Connect";
            const msg = (bodyIn ? bodyIn.value.trim() : "") || "Hi Prem, I would love to connect regarding an opportunity.";
            const fullBody = `Hi Prem,\n\n${msg}\n\nBest regards,\n${sender}`;

            triggerSignalRipple();
            showToast("Launching email client with your message...");
            window.location.href = `mailto:premray1290@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;
        });
    }

    if (copyDraftBtn) {
        copyDraftBtn.addEventListener("click", () => {
            const sender = (nameIn ? nameIn.value.trim() : "") || "Visitor";
            const subject = (subjIn ? subjIn.value.trim() : "") || "Let's Connect";
            const msg = (bodyIn ? bodyIn.value.trim() : "") || "Hi Prem, I would love to connect regarding an opportunity.";
            const draft = `To: premray1290@gmail.com\nSubject: ${subject}\n\nHi Prem,\n${msg}\n\n— ${sender}`;
            triggerSignalRipple();
            copyText(draft, "Message draft");
        });
    }

    // 5. 3D Tilt on Contact Channel Cards
    document.querySelectorAll(".contact-details .contact-detail").forEach(card => {
        card.addEventListener("pointermove", event => {
            const r = card.getBoundingClientRect();
            const nx = (event.clientX - r.left) / (r.width || 1) - 0.5;
            const ny = (event.clientY - r.top) / (r.height || 1) - 0.5;
            card.style.setProperty("--ct-rx", `${(-ny * 4.5).toFixed(2)}deg`);
            card.style.setProperty("--ct-ry", `${(nx * 4.5).toFixed(2)}deg`);
        });
        card.addEventListener("pointerleave", () => {
            card.style.setProperty("--ct-rx", "0deg");
            card.style.setProperty("--ct-ry", "0deg");
        });
    });
})();
