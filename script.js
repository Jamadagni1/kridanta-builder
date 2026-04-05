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

    if ((lastChar === 'ु' || lastChar === 'ू') && isVowel) {
        return joinSanskrit(w1 + "व्" + firstChar) + w2;
    }
    if ((lastChar === 'ि' || lastChar === 'ी') && isVowel) {
        return joinSanskrit(w1 + "य्" + firstChar) + w2;
    }
    if ((lastChar === 'ृ' || lastChar === 'ॄ') && isVowel) {
        return joinSanskrit(w1 + "र्" + firstChar) + w2;
    }

    let isConsonant = "कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह".includes(lastChar);
    if (isConsonant && isVowel) {
        return joinSanskrit(w1 + lastChar + "्" + firstChar) + w2;
    }

    if (lastChar === 'म्' && !isVowel) return w1 + 'ं' + firstChar + w2;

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

        const dData = await dhatusRes.json();
        const sData = await sutrasRes.json();
        const eData = await examplesRes.json();
        const pData = await pratyayasRes.json();

        sanskritDatabase = { ...dData, ...sData, ...eData };
        pratyayaDB = pData.pratyayaDB;

        initializeUI();
    } catch (error) { 
        console.error("Load Error:", error);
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
        const config = ['pada_1_1', 'samjnaSutras', 'pada_8_4'];
        config.forEach(key => {
            if (sanskritDatabase[key]) {
                sanskritDatabase[key].forEach(s => {
                    dropdownContainer.insertAdjacentHTML('beforeend', `
                        <div class="sutra-item">
                            <div class="sutra-header sanskrit-text" onclick="toggleAccordion(event, this)">[${s.id}] ${s.name}</div>
                            <div class="sutra-desc sanskrit-text"><p>${s.desc}</p></div>
                        </div>`);
                });
            }
        });
    }
}

// ==================================================
// 3. मुख्य निर्माण (बटन कार्य)
// ==================================================
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim().replace(/\s+/g, '');

    if(!dhatuStr || !rawPratStr) return alert("धातु और प्रत्यय भरें!");

    let steps = [];
    let pratStr = rawPratStr;
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`उपसर्ग होने से 'क्त्वा' को 'ल्यप्' हुआ।`);
        pratStr = "ल्यप्";
    }

    let dhatuData = sanskritDatabase.dhatus[dhatuStr] || { isSet: true, clean: dhatuStr };
    let activeDhatu = dhatuData.clean || dhatuStr;
    let pratData = pratyayaDB[pratStr] || { real: pratStr, type: "akit", lopa: "अज्ञात" };

    steps.push(`इत्-लोप के बाद बचा: ${pratData.real}`);

    if (pratData.type === "kit" || pratData.type === "ngit") {
        steps.push(`[१.१.५] गुण/वृद्धि निषेध।`);
    } else if (pratData.type.includes("nit") || pratData.type.includes("nnit")) {
        activeDhatu = autoVriddhi(activeDhatu);
        steps.push(`वृद्धि कार्य: ${activeDhatu}`);
    } else {
        activeDhatu = autoGuna(activeDhatu);
        steps.push(`गुण कार्य: ${activeDhatu}`);
    }

    let isValadi = !['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ', 'य'].includes(pratData.real.charAt(0));
    let itAgama = (dhatuData.isSet && isValadi && pratStr !== "ल्यप्");

    let baseForm = itAgama ? applySandhi(activeDhatu, "इ" + pratData.real) : applySandhi(activeDhatu, pratData.real);
    baseForm = joinSanskrit(baseForm);

    let finalForm = upa ? applySandhi(upa === "आङ्" ? "आ" : upa, baseForm) : baseForm;
    finalForm = joinSanskrit(finalForm);

    document.getElementById("finalOutput").innerText = finalForm;
    document.getElementById("prakriyaSteps").innerHTML = steps.map((s, i) => `<li>${i+1}. ${s}</li>`).join("");
    document.getElementById("resultSection").classList.add("active");
}

function toggleAccordion(e, el) { e.stopPropagation(); el.parentElement.classList.toggle("active"); }
function toggleSutraDropdown(e) { e.stopPropagation(); document.getElementById("sutraDropdown").classList.toggle("show"); }
function toggleMobileMenu() { document.getElementById("nav-menu").classList.toggle("active"); }
function toggleDark() { document.body.classList.toggle("dark"); }
function openSearchModal() { document.getElementById("searchModal").style.display = "block"; }
function closeSearchModal() { document.getElementById("searchModal").style.display = "none"; }

window.onload = loadDatabase;
