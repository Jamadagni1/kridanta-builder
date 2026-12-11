const SEARCH_PLACEHOLDERS = {
    hi: [
        "उदाहरण खोजें...",
        "कृदन्त खोजें...",
        "तिङन्त खोजें...",
        "तद्धितान्त खोजें...",
        "सुबन्त खोजें...",
        "सूत्र खोजें...",
        "धातु खोजें...",
        "शब्दरूप खोजें...",
        "धातुरूप खोजें...",
        "प्रश्नोत्तरी AI से पूछें..."
    ],
    sa: [
        "उदाहरणम् अन्वेषय...",
        "कृदन्तम् अन्वेषय...",
        "तिङन्तम् अन्वेषय...",
        "तद्धितान्तम् अन्वेषय...",
        "सुबन्तम् अन्वेषय...",
        "सूत्राणि अन्वेषय...",
        "धातून् अन्वेषय...",
        "शब्दरूपाणि अन्वेषय...",
        "धातुरूपाणि अन्वेषय...",
        "प्रश्नोत्तरी AI पृच्छ..."
    ],
    en: [
        "Search Examples...",
        "Search Kridanta...",
        "Search Tinnanta...",
        "Search Taddhitanta...",
        "Search Subanta...",
        "Search Sutras...",
        "Search Dhatus...",
        "Search Shabda Rupa...",
        "Search Dhatu Rupa...",
        "Ask Q&A AI..."
    ]
};

const MAHESWARA_SUTRAS = [
    "अइउण्", "ऋऌक्", "एओङ्", "ऐऔच्",
    "हयवरट्", "लण्", "ञमङणनम्", "झभञ्",
    "घढधष्", "जबगडदश्", "खफछठथचटतव्", "कपय्",
    "शषसर्", "हल्"
];

const SANSKRIT_UPASARGAS = [
    "प्र", "परा", "अप", "सम्", "अनु", "अव", "निस्", "निर्",
    "दुस्", "दुर्", "वि", "आङ्", "नि", "अधि", "अपि", "अति",
    "सु", "उत्", "अभि", "प्रति", "परि", "उप"
];

const SANSKRIT_VARNAS_AND_SYMBOLS = [
    "अ", "इ", "उ", "ण्", "ऋ", "ऌ", "क्", "ए", "ओ", "ङ्", "ऐ", "औ", "च्",
    "ह", "य", "व", "र", "ट्", "ल", "ञ", "म", "ङ", "ण", "न", "म्",
    "झ", "भ", "ञ्", "घ", "ढ", "ध", "ष्", "ज", "ब", "ग", "ड", "द", "श्",
    "ख", "फ", "छ", "ठ", "थ", "च", "ट", "त", "व्", "क", "प", "य्",
    "श", "ष", "स", "र्", "ल्", "ॐ", "॥", "श्र"
];

let typingTimerId = null;

function getCurrentSiteLang() {
    try {
        return localStorage.getItem("siteLang") || "hi";
    } catch (e) {
        return "hi";
    }
}

function initTypingPlaceholder() {
    const searchInput = document.getElementById("searchInput");
    if (!searchInput) return;

    if (typingTimerId) {
        clearTimeout(typingTimerId);
        typingTimerId = null;
    }

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let lastLang = getCurrentSiteLang();

    function scheduleNext(fn, delay) {
        typingTimerId = setTimeout(fn, delay);
    }

    function type() {
        const inputEl = document.getElementById("searchInput");
        if (!inputEl) return;

        // यदि उपयोगकर्ता पहले से कुछ लिख रहा है, तो placeholder एनिमेशन को रोकें/संभालें
        if (inputEl.value.trim().length > 0) {
            scheduleNext(type, 500);
            return;
        }

        const currentLang = getCurrentSiteLang();
        if (currentLang !== lastLang) {
            lastLang = currentLang;
            phraseIndex = 0;
            charIndex = 0;
            isDeleting = false;
        }

        const phrases = SEARCH_PLACEHOLDERS[currentLang] || SEARCH_PLACEHOLDERS.hi;
        if (!phrases.length) return;

        if (phraseIndex >= phrases.length) {
            phraseIndex = 0;
        }

        const currentPhrase = phrases[phraseIndex];

        if (!isDeleting) {
            charIndex = Math.min(currentPhrase.length, charIndex + 1);
            inputEl.setAttribute("placeholder", currentPhrase.slice(0, charIndex));

            if (charIndex >= currentPhrase.length) {
                isDeleting = true;
                scheduleNext(type, 2100);
            } else {
                scheduleNext(type, 70);
            }
        } else {
            charIndex = Math.max(0, charIndex - 1);
            inputEl.setAttribute("placeholder", currentPhrase.slice(0, charIndex));

            if (charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                scheduleNext(type, 380);
            } else {
                scheduleNext(type, 35);
            }
        }
    }

    scheduleNext(type, 500);
}

function initFloatingSanskrit() {
    const container = document.getElementById("floating-sanskrit-container");
    if (!container) return;

    container.innerHTML = "";

    const words = [
        ...MAHESWARA_SUTRAS,
        ...SANSKRIT_UPASARGAS,
        ...SANSKRIT_VARNAS_AND_SYMBOLS
    ];

    const isSmallScreen = window.innerWidth < 768;
    const wordCount = isSmallScreen ? 85 : 140;
    const burstCount = isSmallScreen ? 24 : 36;

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < wordCount; i++) {
        const el = createFloatingWordElement(words, false);
        fragment.appendChild(el);
    }
    container.appendChild(fragment);

    for (let i = 0; i < burstCount; i++) {
        setTimeout(() => {
            const activeContainer = document.getElementById("floating-sanskrit-container");
            if (!activeContainer) return;
            const burstEl = createFloatingWordElement(words, true);
            activeContainer.appendChild(burstEl);

            const lifeMs = parseFloat(burstEl.style.animationDuration || "4") * 1000;
            setTimeout(() => {
                if (burstEl.parentNode) burstEl.remove();
            }, lifeMs + 100);
        }, i * 35);
    }
}

function createFloatingWordElement(words, isBurst) {
    const wordEl = document.createElement("div");
    wordEl.className = "floating-word";
    wordEl.textContent = words[Math.floor(Math.random() * words.length)];

    let startX;
    let startZ;
    let endX;
    let duration;
    let delay;

    if (isBurst) {
        startX = 50 + (Math.random() * 20 - 10);
        startZ = Math.random() * -260;
        endX = Math.max(5, Math.min(95, startX + (Math.random() * 70 - 35)));
        duration = Math.random() * 3.2 + 2.8;
        delay = 0;
    } else {
        startX = Math.random() * 94 + 2;
        startZ = -(Math.random() * 550 + 100);
        endX = Math.max(2, Math.min(96, startX + (Math.random() * 36 - 18)));
        duration = Math.random() * 10 + 16;
        delay = -(Math.random() * 25);
    }

    const fontSize = Math.random() * 1.35 + 1.15;
    const maxOpacity = Math.random() * 0.22 + 0.06;

    wordEl.style.left = `${startX}%`;
    wordEl.style.fontSize = `${fontSize.toFixed(2)}rem`;
    wordEl.style.animationDuration = `${duration.toFixed(2)}s`;
    wordEl.style.animationDelay = `${delay.toFixed(2)}s`;
    wordEl.style.setProperty("--max-opacity", maxOpacity.toFixed(2));
    wordEl.style.setProperty("--start-x", `${startX.toFixed(1)}vw`);
    wordEl.style.setProperty("--start-y", isBurst ? "50vh" : "108vh");
    wordEl.style.setProperty("--start-z", `${startZ.toFixed(0)}px`);
    wordEl.style.setProperty("--end-x", `${endX.toFixed(1)}vw`);

    if (isBurst) {
        wordEl.style.filter = "blur(0px)";
        wordEl.style.zIndex = "100";
    }

    return wordEl;
}

document.addEventListener("DOMContentLoaded", () => {
    initFloatingSanskrit();
    initTypingPlaceholder();
});
