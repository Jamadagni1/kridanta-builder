let sanskritDatabase = {};
let pratyayaDB = {}; 

// ==================================================
// 1. शुद्ध पाणिनीय नियम (Core Functions)
// ==================================================

// वर्ण संयोजन: 'व्' + 'ए' = 'वे'
function joinSanskrit(text) {
    if (!text) return "";
    const vowelMap = { '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी', '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ', '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ' };
    for (let [key, val] of Object.entries(vowelMap)) { text = text.split(key).join(val); }
    return text;
}

// गुण कार्य (१.१.२)
function autoGuna(d) {
    if (d.endsWith('ि') || d.endsWith('ी')) return d.slice(0, -1) + 'े';
    if (d.endsWith('ु') || d.endsWith('ू')) return d.slice(0, -1) + 'ो';
    if (d.endsWith('ृ')) return d.slice(0, -1) + 'र्'; 
    if (d.endsWith('्')) {
        return d.replace(/ि([क-ह]्)$/, 'े$1').replace(/ु([क-ह]्)$/, 'ो$1').replace(/ृ([क-ह]्)$/, 'र्$1');
    }
    return d; 
}

// वृद्धि कार्य (१.१.१)
function autoVriddhi(d) {
    if (d.endsWith('ि') || d.endsWith('ी')) return d.slice(0, -1) + 'ै';
    if (d.endsWith('ु') || d.endsWith('ू')) return d.slice(0, -1) + 'ौ';
    if (d.endsWith('ृ')) return d.slice(0, -1) + 'ार्'; 
    if (d.endsWith('्') && !d.match(/[ािीुूृेैोौ][क-ह]्$/) && !d.match(/[क-ह]्[क-ह]्$/)) {
        return d.replace(/([क-ह])([क-ह]्)$/, '$1ा$2'); 
    }
    if (d.endsWith('्')) {
        return d.replace(/ि([क-ह]्)$/, 'ै$1').replace(/ु([क-ह]्)$/, 'ौ$1').replace(/ृ([क-ह]्)$/, 'ार्$1');
    }
    return d; 
}

// सन्धि इंजन (इको यणचि फिक्स के साथ)
function applySandhi(word1, word2) {
    if (!word1) return word2;
    if (!word2) return word1;

    let w1 = word1.slice(0, -1); 
    let lastChar = word1.slice(-1); 
    let firstChar = word2.charAt(0); 
    let w2 = word2.slice(1); 

    let isVowel = "अआइईउऊऋएऐओऔ".includes(firstChar);

    // ६.१.७७ इको यणचि (अन्वेध, नद्यत्र आदि के लिए)
    if ((lastChar === 'ु' || lastChar === 'ू') && isVowel) {
        return joinSanskrit(w1 + "व्" + firstChar) + w2;
    }
    if ((lastChar === 'ि' || lastChar === 'ी') && isVowel) {
        return joinSanskrit(w1 + "य्" + firstChar) + w2;
    }
    if ((lastChar === 'ृ' || lastChar === 'ॄ') && isVowel) {
        return joinSanskrit(w1 + "र्" + firstChar) + w2;
    }

    // सवर्ण दीर्घ/गुण (व्यंजन + स्वर)
    let isConsonant = "कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह".includes(lastChar);
    if (isConsonant && isVowel) {
        return joinSanskrit(w1 + lastChar + "्" + firstChar) + w2;
    }

    // व्यंजन सन्धि (सामान्य)
    if (lastChar === 'म्' && !isVowel) return w1 + 'ं' + firstChar + w2;
    if (lastChar === 'श्' && firstChar === 'त') return w1 + 'ष्ट' + w2; 
    if (lastChar === 'च्' && firstChar === 'त') return w1 + 'क्त' + w2; 
    if (lastChar === 'ज्' && firstChar === 'त') return w1 + 'क्त' + w2; 

    return word1 + word2;
}

// ==================================================
// 2. डेटाबेस लोडिंग और UI
// ==================================================
async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const [dhatusRes, sutrasRes, examplesRes, pratyayasRes] = await Promise.all([
            fetch(`dhatus.json?v=${timestamp}`),
            fetch(`sutras.json?v=${timestamp}`),
            fetch(`examples.json?v=${timestamp}`),
            fetch(`pratyayas.json?v=${timestamp}`)
        ]);

        sanskritDatabase = { 
            ...await dhatusRes.json(), 
            ...await sutrasRes.json(), 
            ...await examplesRes.json() 
        };
        const pData = await pratyayasRes.json();
        pratyayaDB = pData.pratyayaDB;

        initializeUI();
    } catch (error) { 
        console.error(error);
        alert("डेटा लोड नहीं हो सका। कृपया JSON फाइलों की जाँच करें।"); 
    }
}

function initializeUI() {
    let upaList = document.getElementById("upaList");
    if (upaList && sanskritDatabase.upasargas) {
        upaList.innerHTML = '<option value="">कोई उपसर्ग नहीं</option>';
        sanskritDatabase.upasargas.forEach(u => upaList.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`));
    }
    let dhatuList = document.getElementById("dhatuList");
    if (dhatuList && sanskritDatabase.dhatus) {
        for (let key in sanskritDatabase.dhatus) dhatuList.insertAdjacentHTML('beforeend', `<option value="${key}">${sanskritDatabase.dhatus[key].label}</option>`);
    }
    let pratList = document.getElementById("pratList");
    if (pratList && pratyayaDB) {
        for (let key in pratyayaDB) pratList.insertAdjacentHTML('beforeend', `<option value="${key}">${key}</option>`);
    }

    let dropdownContainer = document.getElementById("sutraDropdown");
    if (dropdownContainer) {
        dropdownContainer.innerHTML = "";
        const padaConfig = [
            { key: 'pada_1_1', color: '#10b981' }, { key: 'samjnaSutras', color: '#10b981' }, 
            { key: 'pada_1_2', color: '#3b82f6' }, { key: 'pada_8_4', color: '#ec4899' }
        ];
        padaConfig.forEach(config => {
            if (sanskritDatabase[config.key]) {
                sanskritDatabase[config.key].forEach(s => {
                    dropdownContainer.insertAdjacentHTML('beforeend', `<div class="sutra-item" style="border-left: 3px solid ${config.color};"><div class="sutra-header sanskrit-text" onclick="toggleAccordion(event, this)">[${s.id}] ${s.name} <i class="fa-solid fa-chevron-down"></i></div><div class="sutra-desc sanskrit-text"><br><b>अर्थ:</b> ${s.desc}<br><br><b>उदाहरण:</b> ${s.examples || '---'}<br><br></div></div>`);
                });
            }
        });
    }
}
window.onload = loadDatabase;

// ==================================================
// 3. मुख्य इंजन (generateKridanta)
// ==================================================
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim().replace(/\s+/g, '');

    if(!dhatuStr || !rawPratStr) return alert("कृपया धातु और प्रत्यय भरें!");

    let steps = [];
    let baseForm = "";
    let finalForm = "";

    steps.push(`<b>शुरुआत:</b> ${upa ? upa + ' + ' : ''}${dhatuStr} + ${rawPratStr}`);

    let pratStr = rawPratStr;
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`[७.१.३७] उपसर्ग होने से 'क्त्वा' को 'ल्यप्' हुआ।`);
        pratStr = "ल्यप्";
    }

    let dhatuData = sanskritDatabase.dhatus[dhatuStr] || { isSet: true, clean: dhatuStr };
    let activeDhatu = dhatuData.clean || dhatuStr;
    let pratData = pratyayaDB[pratStr] || { real: pratStr, type: "akit", lopa: "अज्ञात" };

    steps.push(`<b>इत्-लोप:</b> प्रत्यय का शुद्ध रूप '<b>${pratData.real}</b>' बचा।`);

    // गुण/वृद्धि
    if (pratData.type === "kit" || pratData.type === "ngit" || pratData.type === "git") {
        steps.push(`[१.१.५] क्ङिति च: गुण/वृद्धि निषेध।`);
    } else if (pratData.type.includes("nit") || pratData.type.includes("nnit")) {
        activeDhatu = autoVriddhi(activeDhatu);
        steps.push(`<b>वृद्धि:</b> धातु को वृद्धि हुई -> <b>${activeDhatu}</b>`);
    } else {
        activeDhatu = autoGuna(activeDhatu);
        steps.push(`<b>गुण:</b> धातु को गुण हुआ -> <b>${activeDhatu}</b>`);
    }

    // इट्-आगम
    let isValadi = !['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ', 'य'].includes(pratData.real.charAt(0));
    let itAgama = (dhatuData.isSet && isValadi && pratStr !== "ल्यप्");

    // सन्धि संयोजन
    if (itAgama) {
        steps.push(`<b>इट्-आगम:</b> 'इ' का आगम हुआ।`);
        baseForm = applySandhi(activeDhatu, "इ" + pratData.real);
    } else {
        baseForm = applySandhi(activeDhatu, pratData.real);
    }

    baseForm = joinSanskrit(baseForm);

    // उपसर्ग योग
    if (upa !== "") {
        let uBase = upa === "आङ्" ? "आ" : upa;
        finalForm = applySandhi(uBase, baseForm);
        finalForm = joinSanskrit(finalForm);
        steps.push(`<b>उपसर्ग योग:</b> '${uBase}' + '${baseForm}' = <b>${finalForm}</b>`);
    } else {
        finalForm = baseForm;
    }

    steps.push(`<b>सिद्ध रूप:</b> <span style="color:#ec4899; font-size:1.2em;">${finalForm}</span>`);

    document.getElementById("finalOutput").innerText = finalForm;
    let stepsHtml = steps.map((s, index) => `<li class="step-item"><div style="background:#3b82f6; color:white; width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; font-weight:bold; font-size:14px;">${index+1}</div> <div>${s}</div></li>`).join("");
    document.getElementById("prakriyaSteps").innerHTML = stepsHtml;

    document.getElementById("resultSection").classList.add("active");
    document.getElementById("prakriyaBox").classList.remove("show");
    setTimeout(() => { document.getElementById("resultSection").scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 100);
}

// UI Helpers (Toggle, Dark, Modal)
function togglePrakriya() { document.getElementById("prakriyaBox").classList.toggle("show"); }
function toggleMobileMenu() { document.getElementById("nav-menu").classList.toggle("active"); }
function closeMobileMenu() { document.getElementById("nav-menu").classList.remove("active"); }
function toggleSutraDropdown(event) { event.stopPropagation(); document.getElementById("sutraDropdown").classList.toggle("show"); }
function toggleAccordion(event, element) { event.stopPropagation(); element.parentElement.classList.toggle("active"); }
function toggleDark() { document.body.classList.toggle("dark"); }
function openSearchModal() { document.getElementById("searchModal").style.display = "block"; }
function closeSearchModal() { document.getElementById("searchModal").style.display = "none"; }

function performSearch() {
    let query = document.getElementById("searchInput").value.trim();
    let resultsDiv = document.getElementById("searchResults");
    if (!query || !sanskritDatabase.examples) return;
    let matched = sanskritDatabase.examples.filter(i => i.ex.includes(query) || i.sutra.includes(query));
    resultsDiv.innerHTML = matched.map(m => `<div class="result-card"><div class="ex-text sanskrit-text">${m.ex}</div><div class="su-text sanskrit-text"><b>सूत्र:</b> ${m.sutra}</div></div>`).join("");
}let sanskritDatabase = {};
let pratyayaDB = {}; 

// ==================================================
// 1. शुद्ध पाणिनीय नियम (Internal Logic)
// ==================================================

// वर्णों को आपस में जोड़ना (जैसे व् + ए = वे)
function joinSanskrit(text) {
    if (!text) return "";
    const vowelMap = { '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी', '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ', '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ' };
    for (let [key, val] of Object.entries(vowelMap)) { text = text.split(key).join(val); }
    return text;
}

// गुण कार्य (१.१.२)
function autoGuna(d) {
    if (d.endsWith('ि') || d.endsWith('ी')) return d.slice(0, -1) + 'े';
    if (d.endsWith('ु') || d.endsWith('ू')) return d.slice(0, -1) + 'ो';
    if (d.endsWith('ृ')) return d.slice(0, -1) + 'र्'; 
    if (d.endsWith('्')) {
        return d.replace(/ि([क-ह]्)$/, 'े$1').replace(/ु([क-ह]्)$/, 'ो$1').replace(/ृ([क-ह]्)$/, 'र्$1');
    }
    return d; 
}

// वृद्धि कार्य (१.१.१)
function autoVriddhi(d) {
    if (d.endsWith('ि') || d.endsWith('ी')) return d.slice(0, -1) + 'ै';
    if (d.endsWith('ु') || d.endsWith('ू')) return d.slice(0, -1) + 'ौ';
    if (d.endsWith('ृ')) return d.slice(0, -1) + 'ार्'; 
    if (d.endsWith('्') && !d.match(/[ािीुूृेैोौ][क-ह]्$/) && !d.match(/[क-ह]्[क-ह]्$/)) {
        return d.replace(/([क-ह])([क-ह]्)$/, '$1ा$2'); 
    }
    if (d.endsWith('्')) {
        return d.replace(/ि([क-ह]्)$/, 'ै$1').replace(/ु([क-ह]्)$/, 'ौ$1').replace(/ृ([क-ह]्)$/, 'ार्$1');
    }
    return d; 
}

// शुद्ध सन्धि इंजन (इको यणचि आदि - 'अन्वेध' फिक्स के साथ)
function applySandhi(word1, word2) {
    if (!word1) return word2;
    if (!word2) return word1;

    let w1 = word1.slice(0, -1); 
    let lastChar = word1.slice(-1); 
    let firstChar = word2.charAt(0); 
    let w2 = word2.slice(1); 

    let isVowel = "अआइईउऊऋएऐओऔ".includes(firstChar);

    // ६.१.७७ इको यणचि (अन्वेध, नद्यत्र आदि के लिए)
    if ((lastChar === 'ु' || lastChar === 'ू') && isVowel) {
        return joinSanskrit(w1 + "व्" + firstChar) + w2;
    }
    if ((lastChar === 'ि' || lastChar === 'ी') && isVowel) {
        return joinSanskrit(w1 + "य्" + firstChar) + w2;
    }
    if ((lastChar === 'ृ' || lastChar === 'ॄ') && isVowel) {
        return joinSanskrit(w1 + "र्" + firstChar) + w2;
    }

    // एचोऽयवायावः (नयनम्, नायकः के लिए)
    if (lastChar === 'े' && isVowel) return joinSanskrit(w1 + "य्" + firstChar) + w2;
    if (lastChar === 'ै' && isVowel) return joinSanskrit(w1 + "ाय्" + firstChar) + w2;
    if (lastChar === 'ो' && isVowel) return joinSanskrit(w1 + "व्" + firstChar) + w2;
    if (lastChar === 'ौ' && isVowel) return joinSanskrit(w1 + "ाव्" + firstChar) + w2;

    // व्यंजन सन्धि (श्चुत्व/कुत्व आदि)
    if (lastChar === 'म्' && !isVowel) return w1 + 'ं' + firstChar + w2;
    if (lastChar === 'श्' && firstChar === 'त') return w1 + 'ष्ट' + w2; 
    if (lastChar === 'च्' && firstChar === 'त') return w1 + 'क्त' + w2; 
    if (lastChar === 'ज्' && firstChar === 'त') return w1 + 'क्त' + w2; 

    // सामान्य संयोग (व्यंजन + स्वर)
    let isConsonant = "कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह".includes(lastChar);
    if (isConsonant && isVowel) {
        return joinSanskrit(w1 + lastChar + "्" + firstChar) + w2;
    }

    return word1 + word2;
}

// ==================================================
// 2. डेटाबेस लोडिंग और UI
// ==================================================
async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const [dhatusRes, sutrasRes, examplesRes, pratyayasRes] = await Promise.all([
            fetch(`dhatus.json?v=${timestamp}`),
            fetch(`sutras.json?v=${timestamp}`),
            fetch(`examples.json?v=${timestamp}`),
            fetch(`pratyayas.json?v=${timestamp}`)
        ]);

        const dhatusData = await dhatusRes.json();
        const sutrasData = await sutrasRes.json();
        const examplesData = await examplesRes.json();
        const pratyayasData = await pratyayasRes.json();

        sanskritDatabase = { ...dhatusData, ...sutrasData, ...examplesData };
        pratyayaDB = pratyayasData.pratyayaDB;

        initializeUI();
    } catch (error) { 
        console.error("Database loading error:", error);
    }
}

function initializeUI() {
    let upaList = document.getElementById("upaList");
    if (upaList && sanskritDatabase.upasargas) {
        upaList.innerHTML = '<option value="">कोई उपसर्ग नहीं</option>';
        sanskritDatabase.upasargas.forEach(u => upaList.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`));
    }
    let dhatuList = document.getElementById("dhatuList");
    if (dhatuList && sanskritDatabase.dhatus) {
        for (let key in sanskritDatabase.dhatus) dhatuList.insertAdjacentHTML('beforeend', `<option value="${key}">${sanskritDatabase.dhatus[key].label}</option>`);
    }
    let pratList = document.getElementById("pratList");
    if (pratList && pratyayaDB) {
        for (let key in pratyayaDB) pratList.insertAdjacentHTML('beforeend', `<option value="${key}">${key}</option>`);
    }

    // १.१ के ७५ सूत्र Dropdown में
    let dropdownContainer = document.getElementById("sutraDropdown");
    if (dropdownContainer && sanskritDatabase.pada_1_1) {
        dropdownContainer.innerHTML = "";
        sanskritDatabase.pada_1_1.forEach(s => {
            dropdownContainer.insertAdjacentHTML('beforeend', `
                <div class="sutra-item" style="border-left: 3px solid #10b981;">
                    <div class="sutra-header sanskrit-text" onclick="toggleAccordion(event, this)">[${s.id}] ${s.name} <i class="fa-solid fa-chevron-down"></i></div>
                    <div class="sutra-desc sanskrit-text">
                        <p><b>अर्थ:</b> ${s.desc}</p>
                        <p style="color:#666; font-size:0.9em; margin-top:5px;"><b>उदाहरण:</b> ${s.examples || '---'}</p>
                    </div>
                </div>`);
        });
    }
}

// ==================================================
// 3. मुख्य निर्माण प्रक्रिया (generateKridanta)
// ==================================================
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim().replace(/\s+/g, '');

    if(!dhatuStr || !rawPratStr) return alert("कृपया धातु और प्रत्यय भरें!");

    let steps = [];
    let baseForm = "";
    let finalForm = "";

    steps.push(`<b>शुरुआत:</b> ${upa ? upa + ' + ' : ''}${dhatuStr} + ${rawPratStr}`);

    // प्रत्यय सुधार
    let pratStr = rawPratStr;
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`[७.१.३७] उपसर्ग होने से 'क्त्वा' को 'ल्यप्' हुआ।`);
        pratStr = "ल्यप्";
    }

    let dhatuData = sanskritDatabase.dhatus[dhatuStr] || { isSet: true, clean: dhatuStr };
    let activeDhatu = dhatuData.clean || dhatuStr;
    let pratData = pratyayaDB[pratStr] || { real: pratStr, type: "akit", lopa: "अज्ञात" };

    steps.push(`<b>इत्-लोप:</b> प्रत्यय का शुद्ध रूप '<b>${pratData.real}</b>' बचा।`);

    // गुण/वृद्धि नियम
    if (pratData.type === "kit" || pratData.type === "ngit") {
        steps.push(`[१.१.५] क्ङिति च: गुण/वृद्धि निषेध।`);
    } else if (pratData.type.includes("nit") || pratData.type.includes("nnit")) {
        activeDhatu = autoVriddhi(activeDhatu);
        steps.push(`वृद्धि कार्य -> <b>${activeDhatu}</b>`);
    } else {
        activeDhatu = autoGuna(activeDhatu);
        steps.push(`गुण कार्य -> <b>${activeDhatu}</b>`);
    }

    // इट्-आगम जाँच
    let isValadi = !['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ', 'य'].includes(pratData.real.charAt(0));
    let itAgama = (dhatuData.isSet && isValadi && pratStr !== "ल्यप्");

    // सन्धि और संयोजन
    if (itAgama) {
        steps.push(`<b>इट्-आगम:</b> सेट् धातु होने से 'इ' का आगम हुआ।`);
        baseForm = applySandhi(activeDhatu, "इ" + pratData.real);
    } else {
        baseForm = applySandhi(activeDhatu, pratData.real);
    }

    // अंतिम सफाई
    baseForm = joinSanskrit(baseForm);

    // उपसर्ग योग
    if (upa !== "") {
        let uBase = upa === "आङ्" ? "आ" : upa;
        finalForm = applySandhi(uBase, baseForm);
        finalForm = joinSanskrit(finalForm);
        steps.push(`<b>उपसर्ग योग:</b> ${uBase} + ${baseForm} = <b>${finalForm}</b>`);
    } else {
        finalForm = baseForm;
    }

    document.getElementById("finalOutput").innerText = finalForm;
    document.getElementById("prakriyaSteps").innerHTML = steps.map((s, i) => `<li class='step-item'>${i+1}. ${s}</li>`).join("");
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

window.onload = loadDatabase;let sanskritDatabase = {};
let pratyayaDB = {}; 

// ==================================================
// 1. डेटाबेस लोडिंग (Concurrent JSON loading)
// ==================================================
async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const [dhatusRes, sutrasRes, examplesRes, pratyayasRes] = await Promise.all([
            fetch(`dhatus.json?v=${timestamp}`),
            fetch(`sutras.json?v=${timestamp}`),
            fetch(`examples.json?v=${timestamp}`),
            fetch(`pratyayas.json?v=${timestamp}`)
        ]);

        if (!dhatusRes.ok || !sutrasRes.ok || !examplesRes.ok || !pratyayasRes.ok) {
            throw new Error("JSON files missing or broken.");
        }

        const dhatusData = await dhatusRes.json();
        const sutrasData = await sutrasRes.json();
        const examplesData = await examplesRes.json();
        const pratyayasData = await pratyayasRes.json();

        sanskritDatabase = { ...dhatusData, ...sutrasData, ...examplesData };
        pratyayaDB = pratyayasData.pratyayaDB;

        initializeUI();
    } catch (error) { 
        console.error(error);
        alert("डेटा लोड नहीं हो सका। कृपया JSON फ़ाइलों की जाँच करें।"); 
    }
}

function initializeUI() {
    let upaList = document.getElementById("upaList");
    if (upaList && sanskritDatabase.upasargas) {
        upaList.innerHTML = '<option value="">कोई उपसर्ग नहीं</option>';
        sanskritDatabase.upasargas.forEach(u => { if(u.id !== "") upaList.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`); });
    }
    
    let dhatuList = document.getElementById("dhatuList");
    if (dhatuList && sanskritDatabase.dhatus) {
        dhatuList.innerHTML = '<option value="">धातु चुनें...</option>';
        for (let key in sanskritDatabase.dhatus) { 
            dhatuList.insertAdjacentHTML('beforeend', `<option value="${key}">${sanskritDatabase.dhatus[key].label}</option>`); 
        }
    }
    
    let pratList = document.getElementById("pratList");
    if (pratList && pratyayaDB) {
        pratList.innerHTML = '<option value="">प्रत्यय चुनें...</option>';
        for (let key in pratyayaDB) { 
            pratList.insertAdjacentHTML('beforeend', `<option value="${key}">${key}</option>`); 
        }
    }

    let dropdownContainer = document.getElementById("sutraDropdown");
    if (dropdownContainer) {
        dropdownContainer.innerHTML = "";
        const padaConfig = [
            { key: 'pada_1_1', color: '#10b981' }, { key: 'samjnaSutras', color: '#10b981' }, 
            { key: 'pada_1_2', color: '#3b82f6' }, { key: 'pada_1_3', color: '#ec4899' }, { key: 'pada_1_4', color: '#eab308' },
            { key: 'pada_8_4', color: '#ec4899' }
        ];
        padaConfig.forEach(config => {
            if (sanskritDatabase[config.key]) {
                sanskritDatabase[config.key].forEach(s => {
                    dropdownContainer.insertAdjacentHTML('beforeend', `<div class="sutra-item" style="border-left: 3px solid ${config.color};"><div class="sutra-header sanskrit-text" onclick="toggleAccordion(event, this)">[${s.id}] ${s.name} <i class="fa-solid fa-chevron-down"></i></div><div class="sutra-desc sanskrit-text"><br><b>अर्थ:</b> ${s.desc}<br><br><b>उदाहरण:</b> ${s.examples || 'उपलब्ध नहीं'}<br><br></div></div>`);
                });
            }
        });
    }
}
window.onload = loadDatabase;

// ==================================================
// 🛠️ 3. DYNAMIC PANINIAN ENGINE 🛠️
// ==================================================
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim().replace(/\s+/g, '');

    if(!dhatuStr || !rawPratStr) { alert("कृपया कम से कम एक धातु और प्रत्यय टाइप करें!"); return; }

    let steps = [];
    let baseForm = "";
    let finalForm = "";

    steps.push(`<b>शुरुआत:</b> ${upa ? upa + ' + ' : ''}${dhatuStr} + ${rawPratStr}`);

    let pratStr = rawPratStr;
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`[७.१.३७] उपसर्ग होने के कारण 'क्त्वा' को 'ल्यप्' आदेश हुआ।`);
        pratStr = "ल्यप्";
    }

    let dhatuData = sanskritDatabase.dhatus ? sanskritDatabase.dhatus[dhatuStr] : null;
    let activeDhatu = dhatuStr;

    if (!dhatuData) {
        steps.push(`<i>(नोट: धातु कस्टम है)</i>`);
        dhatuData = { isSet: true, clean: dhatuStr };
    } else {
        activeDhatu = dhatuData.clean;
        if(dhatuData.anubandha && dhatuData.anubandha !== "none") {
            steps.push(`<b>इत्-संज्ञा:</b> <b>${dhatuData.anubandha}</b> का लोप। शेष धातु: <b>${activeDhatu}</b>`);
        }
    }

    let pratData = pratyayaDB[pratStr];
    if (!pratData) {
        steps.push(`<i>(नोट: प्रत्यय कस्टम है)</i>`);
        pratData = { real: pratStr, type: "akit", lopa: "अज्ञात" };
    } else {
        steps.push(`<b>इत्-लोप:</b> ${pratData.lopa}। शेष बचा: <b>${pratData.real}</b>`);
    }

    let activePratyaya = pratData.real;

    // गुण/वृद्धि (Engine का उपयोग)
    if (pratData.type === "kit" || pratData.type === "ngit" || pratData.type === "git") {
        steps.push(`[१.१.५] क्ङिति च: गुण/वृद्धि निषेध।`);
    } else if (pratData.type.includes("nit") || pratData.type.includes("nnit")) {
        activeDhatu = PaniniEngine.applyVriddhi(activeDhatu);
        steps.push(`<b>वृद्धि:</b> धातु को वृद्धि हुई -> <b>${activeDhatu}</b>`);
    } else {
        activeDhatu = PaniniEngine.applyGuna(activeDhatu);
        steps.push(`<b>गुण:</b> धातु को गुण हुआ -> <b>${activeDhatu}</b>`);
    }

    // इट्-आगम
    let isValadi = !['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ', 'य'].includes(activePratyaya.charAt(0));
    let itAgama = (dhatuData.isSet && isValadi && pratStr !== "ल्यप्");
    
    // सन्धि (Engine का उपयोग)
    if (itAgama) {
        steps.push(`<b>इट्-आगम:</b> 'इ' का आगम हुआ।`);
        baseForm = PaniniEngine.applySandhi(activeDhatu, "इ" + activePratyaya);
    } else {
        baseForm = PaniniEngine.applySandhi(activeDhatu, activePratyaya);
    }

    // अंतिम वर्ण संयोजन
    baseForm = PaniniEngine.joinSanskrit(baseForm);

    if (upa !== "") {
        let uBase = upa === "आङ्" ? "आ" : upa;
        finalForm = PaniniEngine.applySandhi(uBase, baseForm);
        finalForm = PaniniEngine.joinSanskrit(finalForm);
        steps.push(`<b>उपसर्ग योग:</b> '${uBase}' + '${baseForm}' = <b>${finalForm}</b>`);
    } else {
        finalForm = baseForm;
    }

    steps.push(`<b>सिद्ध रूप:</b> <span style="color:#ec4899; font-size:1.2em;">${finalForm}</span>`);

    document.getElementById("finalOutput").innerText = finalForm;
    let stepsHtml = steps.map((s, index) => `<li class="step-item"><div style="background:#3b82f6; color:white; width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; font-weight:bold; font-size:14px;">${index+1}</div> <div>${s}</div></li>`).join("");
    document.getElementById("prakriyaSteps").innerHTML = stepsHtml;

    document.getElementById("resultSection").classList.add("active");
    document.getElementById("prakriyaBox").classList.remove("show");
    setTimeout(() => { document.getElementById("resultSection").scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 100);
}

// UI Helpers
function togglePrakriya() { document.getElementById("prakriyaBox").classList.toggle("show"); }
function toggleMobileMenu() { document.getElementById("nav-menu").classList.toggle("active"); }
function closeMobileMenu() { document.getElementById("nav-menu").classList.remove("active"); }
function toggleSutraDropdown(event) { event.stopPropagation(); document.getElementById("sutraDropdown").classList.toggle("show"); }
function toggleAccordion(event, element) { event.stopPropagation(); element.parentElement.classList.toggle("active"); }
function toggleDark() { document.body.classList.toggle("dark"); }
function openSearchModal() { document.getElementById("searchModal").style.display = "block"; }
function closeSearchModal() { document.getElementById("searchModal").style.display = "none"; }

function getSutraDetails(sutraId) {
    const allArrays = ['pada_1_1', 'samjnaSutras', 'pada_1_2', 'pada_8_4'];
    for (let arrayName of allArrays) {
        if (sanskritDatabase[arrayName]) {
            let foundSutra = sanskritDatabase[arrayName].find(s => s.id === sutraId);
            if (foundSutra) return foundSutra;
        }
    }
    return { name: "अज्ञात सूत्र", desc: "विवरण उपलब्ध नहीं" };
}

function performSearch() {
    let query = document.getElementById("searchInput").value.trim();
    let resultsDiv = document.getElementById("searchResults");
    if (query.length === 0) { resultsDiv.innerHTML = ""; return; }
    let matchedExamples = sanskritDatabase.examples.filter(item => item.ex.includes(query) || item.sutra.includes(query));
    let htmlOutput = "";
    matchedExamples.forEach(match => {
        let sutraInfo = getSutraDetails(match.sutra);
        htmlOutput += `<div class="result-card"><div class="ex-text sanskrit-text">${match.ex}</div><div class="su-text sanskrit-text"><b>सूत्र:</b> [${match.sutra}] ${sutraInfo.name}</div><div class="desc-text sanskrit-text">${sutraInfo.desc}</div></div>`;
    });
    resultsDiv.innerHTML = htmlOutput;
}
