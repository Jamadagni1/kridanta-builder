let sanskritDatabase = {};
let pratyayaDB = {}; 

// ==================================================
// 1. वर्ण संयोजन और सन्धि (Core Logic)
// ==================================================
function joinSanskrit(text) {
    if (!text) return "";
    const vowelMap = { '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी', '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ', '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ' };
    for (let [key, val] of Object.entries(vowelMap)) { text = text.split(key).join(val); }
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
    let isConsonantWithA = "कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह".includes(lastChar);

    if (isConsonantWithA && isVowel) {
        if (firstChar === 'अ' || firstChar === 'आ') return w1 + lastChar + 'ा' + w2; 
        if (firstChar === 'इ' || firstChar === 'ई') return w1 + lastChar + 'े' + w2; 
        if (firstChar === 'उ' || firstChar === 'ऊ') return w1 + lastChar + 'ो' + w2; 
        if (firstChar === 'ऋ') return w1 + lastChar + 'र्' + w2; 
        if (firstChar === 'ए' || firstChar === 'ऐ') return w1 + lastChar + 'ै' + w2;
        if (firstChar === 'ओ' || firstChar === 'औ') return w1 + lastChar + 'ौ' + w2;
    }

    // ६.१.७७ इको यणचि (अन्वेध फिक्स)
    if ((lastChar === 'ु' || lastChar === 'ू') && isVowel) return w1 + '्' + joinSanskrit('व्' + firstChar) + w2;
    if ((lastChar === 'ि' || lastChar === 'ी') && isVowel) return w1 + '्' + joinSanskrit('य्' + firstChar) + w2;
    if ((lastChar === 'ृ' || lastChar === 'ॄ') && isVowel) return w1 + '्' + joinSanskrit('र्' + firstChar) + w2;

    if (lastChar === 'म्' && !isVowel) return w1 + 'ं' + firstChar + w2;

    return word1 + word2;
}

// ==================================================
// 2. डेटाबेस लोडिंग और UI Setup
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
    } catch (err) { 
        alert("डेटा लोड एरर: " + err.message); 
    }
}

function initializeUI() {
    // उपसर्ग लिस्ट
    let upaList = document.getElementById("upaList");
    if (upaList && sanskritDatabase.upasargas) {
        sanskritDatabase.upasargas.forEach(u => upaList.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`));
    }
    // धातु लिस्ट
    let dList = document.getElementById("dhatuList");
    if (dList && sanskritDatabase.dhatus) {
        Object.keys(sanskritDatabase.dhatus).forEach(k => dList.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    // प्रत्यय लिस्ट
    let pList = document.getElementById("pratList");
    if (pList && pratyayaDB) {
        Object.keys(pratyayaDB).forEach(k => pList.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    // सूत्र ड्रॉपडाउन
    let container = document.getElementById("sutraDropdown");
    if (container) {
        container.innerHTML = "";
        let keys = ['pada_1_1', 'samjnaSutras'];
        keys.forEach(k => {
            if (sanskritDatabase[k]) {
                sanskritDatabase[k].forEach(s => {
                    container.insertAdjacentHTML('beforeend', `
                        <div class="sutra-item">
                            <div class="sutra-header sanskrit-text" onclick="toggleAccordion(event, this)">[${s.id}] ${s.name}</div>
                            <div class="sutra-desc sanskrit-text">${s.desc}</div>
                        </div>`);
                });
            }
        });
    }
}

// ==================================================
// 3. मुख्य इंजन (generateKridanta)
// ==================================================
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim();

    if(!dhatuStr || !rawPratStr) return alert("धातु और प्रत्यय भरें!");

    let steps = [];
    let pratStr = rawPratStr;
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`उपसर्ग होने से 'क्त्वा' को 'ल्यप्' हुआ।`);
        pratStr = "ल्यप्";
    }

    let dData = sanskritDatabase.dhatus[dhatuStr] || { clean: dhatuStr, isSet: true };
    let activeD = dData.clean || dhatuStr;
    let pData = pratyayaDB[pratStr] || { real: pratStr, type: "akit" };

    if (pData.type === "kit" || pData.type === "ngit") {
        steps.push(`क्ङिति च: गुण निषेध।`);
    } else {
        activeD = autoGuna(activeD);
        steps.push(`गुण कार्य हुआ -> ${activeD}`);
    }

    let res = applySandhi(activeD, pData.real);
    res = joinSanskrit(res);

    if (upa) {
        let uBase = upa === "आङ्" ? "आ" : upa;
        res = applySandhi(uBase, res);
        res = joinSanskrit(res);
    }

    document.getElementById("finalOutput").innerText = res;
    document.getElementById("prakriyaSteps").innerHTML = steps.map(s => `<li>${s}</li>`).join("");
    document.getElementById("resultSection").classList.add("active");
}

// UI Helpers (इनके बिना एरर आता है)
function togglePrakriya() { document.getElementById("prakriyaBox").classList.toggle("show"); }
function toggleAccordion(e, el) { e.stopPropagation(); el.parentElement.classList.toggle("active"); }
function toggleSutraDropdown(e) { e.stopPropagation(); document.getElementById("sutraDropdown").classList.toggle("show"); }
function toggleMobileMenu() { document.getElementById("nav-menu").classList.toggle("active"); }
function toggleDark() { document.body.classList.toggle("dark"); }
function openSearchModal() { document.getElementById("searchModal").style.display = "block"; }
function closeSearchModal() { document.getElementById("searchModal").style.display = "none"; }

window.onload = loadDatabase;
