let sanskritDatabase = { dhatus: {}, upasargas: [], pada_1_1: [], examples: [] };
let pratyayaDB = {};

// १. वर्ण संयोजन (जैसे व् + ए = वे)
function joinSanskrit(text) {
    if (!text) return "";
    const vowelMap = { '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी', '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ', '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ' };
    for (let [key, val] of Object.entries(vowelMap)) { 
        text = text.split(key).join(val); 
    }
    return text;
}

// २. शुद्ध सन्धि इंजन (अन्वेध फिक्स)
function applySandhi(word1, word2) {
    if (!word1) return word2;
    if (!word2) return word1;

    let last = word1.slice(-1);
    let first = word2.charAt(0);
    let w1 = word1.slice(0, -1);
    let w2 = word2.slice(1);
    let vowels = "अआइईउऊऋएऐओऔ";

    // ६.१.७७ इको यणचि (अनु + एध = अन्वेध)
    if ((last === 'ु' || last === 'ू') && vowels.includes(first)) {
        return w1 + "व्" + first + w2; 
    }
    if ((last === 'ि' || last === 'ी') && vowels.includes(first)) {
        return w1 + "य्" + first + w2;
    }

    // व्यंजन + स्वर (पठ् + अ = पठ)
    if (last === '्' && vowels.includes(first)) {
        return word1 + first + w2;
    }

    return word1 + word2;
}

// ३. डेटाबेस लोडिंग (Fixing Loading Logic)
async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const files = ['dhatus.json', 'sutras.json', 'examples.json', 'pratyayas.json'];
        const [d, s, e, p] = await Promise.all(files.map(f => 
            fetch(`${f}?v=${timestamp}`).then(res => res.json())
        ));
        
        sanskritDatabase.dhatus = d.dhatus || {};
        sanskritDatabase.upasargas = d.upasargas || [];
        sanskritDatabase.pada_1_1 = s.pada_1_1 || [];
        sanskritDatabase.examples = e.examples || [];
        pratyayaDB = p.pratyayaDB || {};
        
        initializeUI();
    } catch (err) { 
        console.error("Loading Error:", err);
    }
}

function initializeUI() {
    // Dropdowns भरना
    const upaEl = document.getElementById("upaList");
    if (upaEl && sanskritDatabase.upasargas) {
        upaEl.innerHTML = "";
        sanskritDatabase.upasargas.forEach(u => upaEl.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`));
    }
    
    const dEl = document.getElementById("dhatuList");
    if (dEl) {
        dEl.innerHTML = "";
        Object.keys(sanskritDatabase.dhatus).forEach(k => dEl.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    
    const pEl = document.getElementById("pratList");
    if (pEl) {
        pEl.innerHTML = "";
        Object.keys(pratyayaDB).forEach(k => pEl.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }

    // १.१ के सूत्र दिखाना
    const container = document.getElementById("sutraDropdown");
    if (container && sanskritDatabase.pada_1_1) {
        container.innerHTML = "";
        sanskritDatabase.pada_1_1.forEach(s => {
            container.insertAdjacentHTML('beforeend', `
                <div class="sutra-item">
                    <div class="sutra-header" onclick="this.parentElement.classList.toggle('active')">[${s.id}] ${s.name} <i class="fa-solid fa-chevron-down"></i></div>
                    <div class="sutra-desc sanskrit-text">${s.desc}</div>
                </div>`);
        });
    }
}

// ४. बटन क्लिक: मुख्य निर्माण (generateKridanta)
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatu = document.getElementById("dhatu").value.trim();
    let prat = document.getElementById("pratyaya").value.trim();

    if (!dhatu || !prat) { alert("धातु और प्रत्यय लिखें!"); return; }

    let steps = [];
    let dData = sanskritDatabase.dhatus[dhatu] || { clean: dhatu, isSet: true };
    let pData = pratyayaDB[prat] || { real: prat, type: "akit" };
    let activeD = dData.clean || dhatu;

    // गुण लॉजिक
    if (pData.type === "kit" || pData.type === "ngit") {
        steps.push("क्ङिति च (1.1.5): गुण निषेध");
    } else {
        if (activeD.endsWith('ि') || activeD.endsWith('ी')) activeD = activeD.slice(0,-1) + 'े';
        else if (activeD.endsWith('ु') || activeD.endsWith('ू')) activeD = activeD.slice(0,-1) + 'ो';
        steps.push("सार्वधातुकार्धधातुकयोः: गुण कार्य हुआ");
    }

    // सन्धि प्रक्रिया
    let res = applySandhi(activeD, pData.real);
    
    // उपसर्ग योग
    if (upa) {
        let uBase = upa === "आङ्" ? "आ" : upa;
        res = applySandhi(uBase, res);
    }

    // अंतिम वर्ण संयोजन (अन्वेध फिक्स)
    let finalOutputText = joinSanskrit(res);

    // UI पर परिणाम दिखाना
    document.getElementById("finalOutput").innerText = finalOutputText;
    document.getElementById("prakriyaSteps").innerHTML = steps.map(s => `<li>${s}</li>`).join("");
    document.getElementById("resultSection").classList.add("active");
    
    // स्मूथ स्क्रोल
    document.getElementById("resultSection").scrollIntoView({ behavior: 'smooth' });
}

// UI Helpers
function togglePrakriya() { document.getElementById("prakriyaBox").classList.toggle("show"); }
function toggleSutraDropdown(e) { e.stopPropagation(); document.getElementById("sutraDropdown").classList.toggle("show"); }
function toggleMobileMenu() { document.getElementById("nav-menu").classList.toggle("active"); }
function toggleDark() { document.body.classList.toggle("dark"); }
function openSearchModal() { document.getElementById("searchModal").style.display = "block"; }
function closeSearchModal() { document.getElementById("searchModal").style.display = "none"; }

window.onload = loadDatabase;let sanskritDatabase = {};
let pratyayaDB = {};

// १. शुद्ध वर्ण संयोजन (जैसे व् + ए = वे)
function joinSanskrit(text) {
    if (!text) return "";
    const vowelMap = { '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी', '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ', '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ' };
    for (let [key, val] of Object.entries(vowelMap)) { 
        text = text.split(key).join(val); 
    }
    return text;
}

// २. शुद्ध सन्धि इंजन (अन्वेध फिक्स के साथ)
function applySandhi(word1, word2) {
    if (!word1) return word2;
    if (!word2) return word1;

    let w1 = word1.slice(0, -1);
    let last = word1.slice(-1);
    let first = word2.charAt(0);
    let w2 = word2.slice(1);
    let vowels = "अआइईउऊऋएऐओऔ";

    // ६.१.७७ इको यणचि (अनु + एध = अन्वेध)
    if ((last === 'ु' || last === 'ू') && vowels.includes(first)) {
        return w1 + "व्" + first + w2; 
    }
    if ((last === 'ि' || last === 'ी') && vowels.includes(first)) {
        return w1 + "य्" + first + w2;
    }

    // एचोऽयवायावः (ने + अन = नयन)
    if (last === 'े' && vowels.includes(first)) return w1 + "य्" + first + w2;
    if (last === 'ो' && vowels.includes(first)) return w1 + "व्" + first + w2;
    if (last === 'ै' && vowels.includes(first)) return w1 + "ाय्" + first + w2;
    if (last === 'ौ' && vowels.includes(first)) return w1 + "ाव्" + first + w2;

    // व्यंजन + स्वर (पठ् + अ = पठ)
    if (last === '्' && vowels.includes(first)) {
        return word1 + first + w2;
    }

    return word1 + word2;
}

// ३. डेटाबेस लोडिंग
async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const files = ['dhatus.json', 'sutras.json', 'examples.json', 'pratyayas.json'];
        const [d, s, e, p] = await Promise.all(files.map(f => fetch(`${f}?v=${timestamp}`).then(res => res.json())));
        
        sanskritDatabase = { ...d, ...s, ...e };
        pratyayaDB = p.pratyayaDB;
        
        initializeUI();
    } catch (err) { console.error("Loading Failed:", err); }
}

function initializeUI() {
    // Dropdowns भरना
    const upaEl = document.getElementById("upaList");
    if (upaEl && sanskritDatabase.upasargas) {
        sanskritDatabase.upasargas.forEach(u => upaEl.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`));
    }
    const dEl = document.getElementById("dhatuList");
    if (dEl && sanskritDatabase.dhatus) {
        Object.keys(sanskritDatabase.dhatus).forEach(k => dEl.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    const pEl = document.getElementById("pratList");
    if (pEl && pratyayaDB) {
        Object.keys(pratyayaDB).forEach(k => pEl.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }

    // १.१ के सूत्र दिखाना
    const container = document.getElementById("sutraDropdown");
    if (container && sanskritDatabase.pada_1_1) {
        container.innerHTML = "";
        sanskritDatabase.pada_1_1.forEach(s => {
            container.insertAdjacentHTML('beforeend', `<div class="sutra-item"><div class="sutra-header" onclick="this.parentElement.classList.toggle('active')">[${s.id}] ${s.name}</div><div class="sutra-desc">${s.desc}</div></div>`);
        });
    }
}

// ४. बटन क्लिक: शब्द निर्माण
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatu = document.getElementById("dhatu").value.trim();
    let prat = document.getElementById("pratyaya").value.trim();

    if (!dhatu || !prat) return alert("धातु और प्रत्यय लिखें!");

    let steps = [];
    let dData = sanskritDatabase.dhatus[dhatu] || { clean: dhatu, isSet: true };
    let pData = pratyayaDB[prat] || { real: prat, type: "akit" };
    let activeD = dData.clean;

    // गुण/वृद्धि लॉजिक (सरल)
    if (pData.type === "kit" || pData.type === "ngit") {
        steps.push("क्ङिति च: गुण निषेध");
    } else {
        if (activeD.endsWith('ि') || activeD.endsWith('ी')) activeD = activeD.slice(0,-1) + 'े';
        else if (activeD.endsWith('ु') || activeD.endsWith('ू')) activeD = activeD.slice(0,-1) + 'ो';
        steps.push("सार्वधातुकार्धधातुकयोः: गुण कार्य");
    }

    // सन्धि प्रक्रिया
    let res = applySandhi(activeD, pData.real);
    
    if (upa) {
        let uBase = upa === "आङ्" ? "आ" : upa;
        res = applySandhi(uBase, res);
    }

    // वर्ण संयोजन (अन्वेध फिक्स यहाँ काम करेगा)
    let final = joinSanskrit(res);

    document.getElementById("finalOutput").innerText = final;
    document.getElementById("prakriyaSteps").innerHTML = steps.map(s => `<li>${s}</li>`).join("");
    document.getElementById("resultSection").classList.add("active");
}

// UI Helpers
function toggleSutraDropdown(e) { e.stopPropagation(); document.getElementById("sutraDropdown").classList.toggle("show"); }
function toggleDark() { document.body.classList.toggle("dark"); }
function openSearchModal() { document.getElementById("searchModal").style.display = "block"; }
function closeSearchModal() { document.getElementById("searchModal").style.display = "none"; }

window.onload = loadDatabase;
