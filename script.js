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

    // ६.१.७७ इको यणचि (अन्वेध फिक्स)
    if ((lastChar === 'ु' || lastChar === 'ू') && isVowel) return w1 + '्' + joinSanskrit('व्' + firstChar) + w2;
    if ((lastChar === 'ि' || lastChar === 'ी') && isVowel) return w1 + '्' + joinSanskrit('य्' + firstChar) + w2;
    if ((lastChar === 'ृ' || lastChar === 'ॄ') && isVowel) return w1 + '्' + joinSanskrit('र्' + firstChar) + w2;

    // ८.४.४० स्तोः श्चुना श्चुः आदि के लिए सामान्य मेल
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
        sanskritDatabase = { ...await dRes.json(), ...await sRes.json(), ...await eRes.json() };
        let pData = await pRes.json();
        pratyayaDB = pData.pratyayaDB;
        initializeUI();
    } catch (err) { console.error("Loading Error:", err); }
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
// 3. मुख्य इंजन (सूत्रों के साथ सिद्धि)
// ==================================================
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim();

    if(!dhatuStr || !rawPratStr) return alert("धातु और प्रत्यय भरें!");

    let steps = [];
    let baseForm = "";
    
    // १. आरम्भ
    steps.push(`<b>आरम्भ:</b> ${upa ? upa + ' + ' : ''}${dhatuStr} + ${rawPratStr}`);

    // २. ल्यप् आदेश
    let pratStr = rawPratStr;
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`<b>आदेश:</b> उपसर्ग होने के कारण '<b>समासेऽनञ्पूर्वे क्त्वो ल्यप्</b>' (७.१.३७) से 'क्त्वा' को 'ल्यप्' आदेश हुआ।`);
        pratStr = "ल्यप्";
    }

    let dData = sanskritDatabase.dhatus[dhatuStr] || { clean: dhatuStr, isSet: true, anubandha: "none" };
    let activeD = dData.clean || dhatuStr;
    let pData = pratyayaDB[pratStr] || { real: pratStr, type: "akit", lopa: "अज्ञात" };

    // ३. इत्-संज्ञा व लोप
    if (dData.anubandha && dData.anubandha !== "none") {
        steps.push(`<b>इत्-लोप:</b> '<b>आदिर्ञिटुडवः</b>' (१.३.५) या '<b>हलन्त्यम्</b>' (१.३.३) से धातु के '${dData.anubandha}' का लोप होकर '<b>${activeD}</b>' बचा।`);
    }
    steps.push(`<b>इत्-लोप:</b> '<b>लशक्वतद्धिते</b>' (१.३.८) आदि सूत्रों से प्रत्यय के इत्-संज्ञक वर्णों का लोप होकर '<b>${pData.real}</b>' शेष बचा।`);

    // ४. गुण/वृद्धि (१.१.१ - १.१.५)
    if (pData.type === "kit" || pData.type === "ngit") {
        steps.push(`<b>निषेध:</b> प्रत्यय कित्/ङित् होने से '<b>क्ङिति च</b>' (१.१.५) सूत्र द्वारा गुण/वृद्धि का निषेध हुआ।`);
    } else if (pData.type.includes("nit") || pData.type.includes("nnit")) {
        activeD = autoVriddhi(activeD);
        steps.push(`<b>वृद्धि:</b> ञित्/णित् प्रत्यय परे होने से '<b>अचो ञ्णिति</b>' (७.२.११५) या '<b>अत उपधायाः</b>' (७.२.११६) से धातु को वृद्धि होकर '<b>${activeD}</b>' बना।`);
    } else {
        let oldD = activeD;
        activeD = autoGuna(activeD);
        if(oldD !== activeD) steps.push(`<b>गुण:</b> '<b>सार्वधातुकार्धधातुकयोः</b>' (७.३.८४) से धातु को गुण होकर '<b>${activeD}</b>' बना।`);
    }

    // ५. इट्-आगम
    let isValadi = !['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ', 'य'].includes(pData.real.charAt(0));
    let itAgama = (dData.isSet && isValadi && pratStr !== "ल्यप्");
    let sandhiInput = activeD;
    if (itAgama) {
        steps.push(`<b>इट्-आगम:</b> धातु सेट् और प्रत्यय वलादि होने से '<b>आर्धधातुकस्येड् वलादेः</b>' (७.२.३५) से 'इ' का आगम हुआ।`);
        sandhiInput = applySandhi(activeD, "इ" + pData.real);
    } else {
        sandhiInput = applySandhi(activeD, pData.real);
    }

    // ६. सन्धि (इको यणचि)
    baseForm = joinSanskrit(sandhiInput);
    if(sandhiInput.includes('्')) {
        steps.push(`<b>सन्धि:</b> '<b>इको यणचि</b>' (६.१.७७) या वर्ण-संयोजन से '<b>${baseForm}</b>' पद बना।`);
    }

    // ७. उपसर्ग सन्धि
    let finalForm = baseForm;
    if (upa) {
        let uBase = upa === "आङ्" ? "आ" : upa;
        finalForm = joinSanskrit(applySandhi(uBase, baseForm));
        steps.push(`<b>उपसर्ग योग:</b> '<b>उपसर्गाः क्रियायोगे</b>' (१.४.५९) के अनुसार उपसर्ग सन्धि होकर '<b>${finalForm}</b>' सिद्ध हुआ।`);
    }

    // ८. सुप्-विभक्ति
    if (pData.gender === "m") {
        finalForm += "ः";
        steps.push(`<b>विभक्ति:</b> '<b>स्वौजसमौट्...</b>' (४.१.२) से प्रथमा एकवचन में 'सु' (विसर्ग) होकर '<b>${finalForm}</b>' बना।`);
    } else if (pData.gender === "n") {
        finalForm += "म्";
        steps.push(`<b>विभक्ति:</b> '<b>अतोऽम्</b>' (७.१.२४) से नपुंसकलिङ्ग में 'सु' को 'अम्' होकर '<b>${finalForm}</b>' बना।`);
    }

    // UI Result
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
