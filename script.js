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

    // इको यणचि (६.१.७७) - अन्वेध फिक्स
    if ((lastChar === 'ु' || lastChar === 'ू') && isVowel) return w1 + '्' + joinSanskrit('व्' + firstChar) + w2;
    if ((lastChar === 'ि' || lastChar === 'ी') && isVowel) return w1 + '्' + joinSanskrit('य्' + firstChar) + w2;
    if ((lastChar === 'ृ' || lastChar === 'ॄ') && isVowel) return w1 + '्' + joinSanskrit('र्' + firstChar) + w2;

    // व्यंजन + स्वर मेल
    let consonants = "कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह";
    if (consonants.includes(lastChar) && isVowel) {
        return w1 + lastChar + '्' + firstChar + w2;
    }

    return word1 + word2;
}

// ==================================================
// 2. डेटाबेस लोडिंग और UI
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
        sanskritDatabase = { ...await dRes.json(), ...await sRes.json(), ...await eRes.json() };
        let pData = await pRes.json();
        pratyayaDB = pData.pratyayaDB;
        initializeUI();
    } catch (err) { console.error("Load Error:", err); }
}

function initializeUI() {
    let upaList = document.getElementById("upaList");
    if (upaList && sanskritDatabase.upasargas) {
        sanskritDatabase.upasargas.forEach(u => upaList.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`));
    }
    let dList = document.getElementById("dhatuList");
    if (dList && sanskritDatabase.dhatus) {
        Object.keys(sanskritDatabase.dhatus).forEach(k => dList.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    let pList = document.getElementById("pratList");
    if (pList && pratyayaDB) {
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
// 3. मुख्य इंजन (विस्तृत व्याख्या के साथ)
// ==================================================
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim();

    if(!dhatuStr || !rawPratStr) return alert("धातु और प्रत्यय भरें!");

    let steps = [];
    let baseForm = "";
    let finalForm = "";

    // Step 1: आरम्भ
    steps.push(`<b>शुरुआत:</b> ${upa ? upa + ' + ' : ''}${dhatuStr} + ${rawPratStr}`);

    // Step 2: प्रत्यय आदेश (ल्यप्)
    let pratStr = rawPratStr;
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`<b>आदेश:</b> उपसर्ग होने के कारण 'समासेऽनञ्पूर्वे क्त्वो ल्यप्' (7.1.37) से 'क्त्वा' के स्थान पर '<b>ल्यप्</b>' आदेश हुआ।`);
        pratStr = "ल्यप्";
    }

    let dData = sanskritDatabase.dhatus[dhatuStr] || { clean: dhatuStr, isSet: true, anubandha: "none" };
    let activeD = dData.clean || dhatuStr;
    let pData = pratyayaDB[pratStr] || { real: pratStr, type: "akit", lopa: "अज्ञात" };

    // Step 3: इत्-संज्ञा
    if (dData.anubandha && dData.anubandha !== "none") {
        steps.push(`<b>धातु इत्-लोप:</b> 'आदिर्ञिटुडवः' या 'हलन्त्यम्' से ${dData.anubandha} का लोप होकर '<b>${activeD}</b>' शेष बचा।`);
    }
    steps.push(`<b>प्रत्यय इत्-लोप:</b> प्रत्यय में इत्-संज्ञक वर्णों का लोप होकर '<b>${pData.real}</b>' शेष बचा।`);

    // Step 4: गुण/वृद्धि (१.१.१, १.१.२, १.१.५)
    if (pData.type === "kit" || pData.type === "ngit") {
        steps.push(`<b>निषेध:</b> प्रत्यय कित्/ङित् होने से '<b>क्ङिति च</b>' (1.1.5) सूत्र से गुण/वृद्धि का निषेध हुआ।`);
    } else if (pData.type.includes("nit") || pData.type.includes("nnit")) {
        activeD = autoVriddhi(activeD);
        steps.push(`<b>वृद्धि:</b> प्रत्यय ञित्/णित् होने से 'अचो ञ्णिति' (7.2.115) से धातु को वृद्धि होकर '<b>${activeD}</b>' बना।`);
    } else {
        let beforeGuna = activeD;
        activeD = autoGuna(activeD);
        if (beforeGuna !== activeD) {
            steps.push(`<b>गुण:</b> 'सार्वधातुकार्धधातुकयोः' (7.3.84) से धातु को गुण होकर '<b>${activeD}</b>' बना।`);
        }
    }

    // Step 5: इट्-आगम
    let isValadi = !['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ', 'य'].includes(pData.real.charAt(0));
    let itAgama = (dData.isSet && isValadi && pratStr !== "ल्यप्");
    let midForm = activeD;
    if (itAgama) {
        steps.push(`<b>इट्-आगम:</b> धातु सेट् और प्रत्यय वलादि होने से 'आर्धधातुकस्येड् वलादेः' (7.2.35) से '<b>इ</b>' का आगम हुआ।`);
        midForm = applySandhi(activeD, "इ" + pData.real);
    } else {
        midForm = applySandhi(activeD, pData.real);
    }

    // Step 6: सन्धि और संयोजन
    baseForm = joinSanskrit(midForm);
    steps.push(`<b>सन्धि/संयोजन:</b> वर्णों को आपस में जोड़ने पर '<b>${baseForm}</b>' पद बना।`);

    // Step 7: उपसर्ग सन्धि
    if (upa) {
        let uBase = upa === "आङ्" ? "आ" : upa;
        finalForm = applySandhi(uBase, baseForm);
        finalForm = joinSanskrit(finalForm);
        steps.push(`<b>उपसर्ग योग:</b> उपसर्ग '${uBase}' के साथ सन्धि होकर सिद्ध रूप '<b>${finalForm}</b>' बना।`);
    } else {
        finalForm = baseForm;
    }

    // Step 8: सुप्-विभक्ति
    if (pData.gender === "m") finalForm += "ः";
    else if (pData.gender === "n") finalForm += "म्";
    
    steps.push(`<b>पूर्ण सिद्धि:</b> व्याकरण के नियमानुसार '<b>${finalForm}</b>' रूप सिद्ध हुआ।`);

    // UI Output
    document.getElementById("finalOutput").innerText = finalForm;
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
