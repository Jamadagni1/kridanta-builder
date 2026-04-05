let sanskritDatabase = { dhatus: {}, upasargas: [], pada_1_1: [], examples: [] };
let pratyayaDB = {};

// १. वर्ण संयोजन (व् + ए = वे)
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

    let w1 = word1.slice(0, -1); 
    let last = word1.slice(-1); 
    let first = word2.charAt(0); 
    let w2 = word2.slice(1); 
    let vowels = "अआइईउऊऋएऐओऔ";

    // ६.१.७७ इको यणचि (अन्वेध फिक्स: आधा वर्ण सुनिश्चित करने के लिए)
    if ((last === 'ु' || last === 'ू') && vowels.includes(first)) {
        return w1 + "्" + joinSanskrit("व्" + first) + w2;
    }
    if ((last === 'ि' || last === 'ी') && vowels.includes(first)) {
        return w1 + "्" + joinSanskrit("य्" + first) + w2;
    }

    // व्यंजन + स्वर मेल (जैसे पठ् + अ = पठ)
    if (last === "्" && vowels.includes(first)) {
        return word1 + first + w2;
    }

    // सामान्य संयोग
    return word1 + word2;
}

// ३. डेटाबेस लोडिंग और UI
async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const files = ['dhatus.json', 'sutras.json', 'examples.json', 'pratyayas.json'];
        const [d, s, e, p] = await Promise.all(files.map(f => fetch(`${f}?v=${timestamp}`).then(res => res.json())));
        
        sanskritDatabase = { ...d, ...s, ...e };
        pratyayaDB = p.pratyayaDB || {};
        
        initializeUI();
    } catch (err) { 
        console.error("Load Error:", err);
    }
}

function initializeUI() {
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
    const container = document.getElementById("sutraDropdown");
    if (container && sanskritDatabase.pada_1_1) {
        container.innerHTML = "";
        sanskritDatabase.pada_1_1.forEach(s => {
            container.insertAdjacentHTML('beforeend', `<div class="sutra-item"><div class="sutra-header sanskrit-text" onclick="toggleAccordion(event, this)">[${s.id}] ${s.name}</div><div class="sutra-desc sanskrit-text">${s.desc}</div></div>`);
        });
    }
}

// ४. मुख्य निर्माण प्रक्रिया (generateKridanta)
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim();

    if (!dhatuStr || !rawPratStr) return alert("धातु और प्रत्यय भरें!");

    let steps = [];
    let pratStr = rawPratStr;
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`<b>आदेश:</b> उपसर्ग होने से 'क्त्वा' को '<b>ल्यप्</b>' (७.१.३७) हुआ।`);
        pratStr = "ल्यप्";
    }

    let dData = sanskritDatabase.dhatus[dhatuStr] || { clean: dhatuStr, isSet: true };
    let activeD = dData.clean || dhatuStr;
    let pData = pratyayaDB[pratStr] || { real: pratStr, type: "akit" };

    // इत्-लोप व्याख्या
    steps.push(`<b>इत्-लोप:</b> प्रत्यय का शुद्ध रूप बचा: <b>${pData.real}</b>`);

    // गुण कार्य
    if (pData.type === "kit" || pData.type === "ngit") {
        steps.push(`<b>निषेध:</b> '<b>क्ङिति च</b>' (१.१.५) से गुण/वृद्धि का निषेध हुआ।`);
    } else {
        let oldD = activeD;
        activeD = autoGuna(activeD);
        if(oldD !== activeD) steps.push(`<b>गुण:</b> '<b>सार्वधातुकार्धधातुकयोः</b>' (७.३.८४) से गुण होकर '<b>${activeD}</b>' बना।`);
    }

    // सन्धि
    let res = applySandhi(activeD, pData.real);
    if(activeD.slice(-1) === 'ु' || activeD.slice(-1) === 'ि') {
        steps.push(`<b>सन्धि:</b> '<b>इको यणचि</b>' (६.१.७७) से यण् सन्धि हुई।`);
    }

    // उपसर्ग सन्धि
    if (upa) {
        let uBase = upa === "आङ्" ? "आ" : upa;
        res = applySandhi(uBase, res);
    }

    let final = joinSanskrit(res);
    if (pData.gender === "m") final += "ः";
    else if (pData.gender === "n") final += "म्";

    document.getElementById("finalOutput").innerText = final;
    document.getElementById("prakriyaSteps").innerHTML = steps.map((s, i) => `<li><span class="step-num">${i+1}</span> ${s}</li>`).join("");
    document.getElementById("resultSection").classList.add("active");
}

// UI Helpers
function togglePrakriya() { document.getElementById("prakriyaBox").classList.toggle("show"); }
function toggleAccordion(e, el) { e.stopPropagation(); el.parentElement.classList.toggle("active"); }
function toggleSutraDropdown(e) { e.stopPropagation(); document.getElementById("sutraDropdown").classList.toggle("show"); }
function toggleMobileMenu() { document.getElementById("nav-menu").classList.toggle("active"); }
function toggleDark() { document.body.classList.toggle("dark"); }
function openSearchModal() { document.getElementById("searchModal").style.display = "block"; }
function closeSearchModal() { document.getElementById("searchModal").style.display = "none"; }

window.onload = loadDatabase;
