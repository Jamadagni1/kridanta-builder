let sanskritDatabase = {};
let pratyayaDB = {}; 

// ==================================================
// 1. वर्ण संयोजन और सन्धि (Core Logic)
// ==================================================
function joinSanskrit(text) {
    if (!text) return "";
    const vowelMap = { '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी', '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ', '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ' };
    for (let [key, val] of Object.entries(vowelMap)) { 
        text = text.split(key).join(val); 
    }
    return text;
}

function autoGuna(d) {
    if (d.endsWith('ि') || d.endsWith('ी')) return d.slice(0, -1) + 'े';
    if (d.endsWith('ु') || d.endsWith('ू')) return d.slice(0, -1) + 'ो';
    if (d.endsWith('ृ')) return d.slice(0, -1) + 'र्'; 
    if (d.endsWith('्')) {
        return d.replace(/ि([क-ह]्)$/, 'े$1').replace(/ु([क-ह]्)$/, 'ो$1').replace(/ृ([क-ह]्)$/, 'र्$1');
    }
    return d; 
}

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

function applySandhi(word1, word2) {
    if (!word1) return word2;
    if (!word2) return word1;

    let w1 = word1.slice(0, -1); 
    let lastChar = word1.slice(-1); 
    let firstChar = word2.charAt(0); 
    let w2 = word2.slice(1); 

    let vowels = ['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ'];
    let isVowel = vowels.includes(firstChar);

    // इको यणचि (६.१.७७) - अन्वेध फिक्स
    if ((lastChar === 'ु' || lastChar === 'ू') && isVowel) return w1 + '्' + joinSanskrit('व्' + firstChar) + w2;
    if ((lastChar === 'ि' || lastChar === 'ी') && isVowel) return w1 + '्' + joinSanskrit('य्' + firstChar) + w2;
    if ((lastChar === 'ृ' || lastChar === 'ॄ') && isVowel) return w1 + '्' + joinSanskrit('र्' + firstChar) + w2;

    // व्यंजन + स्वर मेल (जैसे उपसर्ग सन्धि के लिए)
    let consonants = "कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह";
    if (consonants.includes(lastChar) && isVowel) {
        return w1 + lastChar + '्' + firstChar + w2;
    }

    return word1 + word2;
}

// ==================================================
// 2. डेटाबेस लोडिंग
// ==================================================
async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const [dRes, sRes, eRes, pRes] = await Promise.all([
            fetch(`dhatus.json?v=${timestamp}`),
            fetch(`sutras.json?v=${timestamp}`),
            fetch(`examples.json?v=${timestamp}`),
            fetch(`pratyayas.json?v=${timestamp}`)
        ]);
        if (!dRes.ok || !sRes.ok || !pRes.ok) throw new Error("फ़ाइलें नहीं मिलीं");

        sanskritDatabase = { ...await dRes.json(), ...await sRes.json(), ...await eRes.json() };
        let pData = await pRes.json();
        pratyayaDB = pData.pratyayaDB;
        initializeUI();
    } catch (err) { console.error("Load Error:", err); }
}

function initializeUI() {
    let upaList = document.getElementById("upaList");
    if (upaList && sanskritDatabase.upasargas) {
        upaList.innerHTML = '<option value="">कोई उपसर्ग नहीं</option>';
        sanskritDatabase.upasargas.forEach(u => upaList.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`));
    }
    let dList = document.getElementById("dhatuList");
    if (dList && sanskritDatabase.dhatus) {
        dList.innerHTML = '<option value="">धातु चुनें...</option>';
        Object.keys(sanskritDatabase.dhatus).forEach(k => dList.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    let pList = document.getElementById("pratList");
    if (pList && pratyayaDB) {
        pList.innerHTML = '<option value="">प्रत्यय चुनें...</option>';
        Object.keys(pratyayaDB).forEach(k => pList.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    let container = document.getElementById("sutraDropdown");
    if (container && sanskritDatabase.pada_1_1) {
        container.innerHTML = "";
        sanskritDatabase.pada_1_1.forEach(s => {
            container.insertAdjacentHTML('beforeend', `<div class="sutra-item"><div class="sutra-header sanskrit-text" onclick="toggleAccordion(event, this)">[${s.id}] ${s.name}</div><div class="sutra-desc sanskrit-text">${s.desc}</div></div>`);
        });
    }
}

// ==================================================
// 3. मुख्य इंजन (सिद्ध प्रक्रिया के साथ)
// ==================================================
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim().replace(/\s+/g, '');

    if(!dhatuStr || !rawPratStr) return alert("धातु और प्रत्यय भरें!");

    let steps = [];
    let finalForm = "";

    steps.push(`<b>आरम्भ:</b> ${upa ? upa + ' + ' : ''}${dhatuStr} + ${rawPratStr}`);

    let pratStr = rawPratStr;
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`<b>आदेश:</b> उपसर्ग होने से '<b>समासेऽनञ्पूर्वे क्त्वो ल्यप्</b>' (७.१.३७) से 'क्त्वा' को 'ल्यप्' हुआ।`);
        pratStr = "ल्यप्";
    }

    let dData = sanskritDatabase.dhatus[dhatuStr] || { clean: dhatuStr, isSet: true, anubandha: "none" };
    let activeD = dData.clean || dhatuStr;
    let pData = pratyayaDB[pratStr] || { real: pratStr, type: "akit", lopa: "अज्ञात" };

    steps.push(`<b>इत्-लोप:</b> प्रत्यय का शुद्ध रूप बचा: <b>${pData.real}</b>`);

    if (pData.type === "kit" || pData.type === "ngit") {
        steps.push(`<b>निषेध:</b> '<b>क्ङिति च</b>' (१.१.५) से गुण/वृद्धि का निषेध हुआ।`);
    } else if (pData.type.includes("nit") || pData.type.includes("nnit")) {
        activeD = autoVriddhi(activeD);
        steps.push(`<b>वृद्धि:</b> '<b>अचो ञ्णिति</b>' (७.२.११५) से वृद्धि हुई -> <b>${activeD}</b>`);
    } else {
        activeD = autoGuna(activeD);
        steps.push(`<b>गुण:</b> '<b>सार्वधातुकार्धधातुकयोः</b>' (७.३.८४) से गुण हुआ -> <b>${activeD}</b>`);
    }

    let isValadi = !['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ', 'य'].includes(pData.real.charAt(0));
    let itAgama = (dData.isSet && isValadi && pratStr !== "ल्यप्");
    
    let baseForm = itAgama ? applySandhi(activeD, "इ" + pData.real) : applySandhi(activeD, pData.real);
    baseForm = joinSanskrit(baseForm);

    if (upa) {
        let uBase = upa === "आङ्" ? "आ" : upa;
        finalForm = joinSanskrit(applySandhi(uBase, baseForm));
        steps.push(`<b>उपसर्ग योग:</b> सन्धि होकर सिद्ध रूप बना -> <b>${finalForm}</b>`);
    } else {
        finalForm = baseForm;
    }

    if (pData.gender === "m") finalForm += "ः";
    else if (pData.gender === "n") finalForm += "म्";

    document.getElementById("finalOutput").innerText = finalForm;
    document.getElementById("prakriyaSteps").innerHTML = steps.map((s, i) => `<li><span class="step-num">${i+1}</span> ${s}</li>`).join("");
    document.getElementById("resultSection").classList.add("active");
    document.getElementById("prakriyaBox").classList.remove("show");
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
