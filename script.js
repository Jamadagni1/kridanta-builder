let sanskritDatabase = {};
let pratyayaDB = {}; 

// ==================================================
// 1. वर्ण संयोजन + Sandhi
// ==================================================
function joinSanskrit(text) {
    const vowelMap = {
        'अअ': 'आ', 'अइ': 'ए', 'अउ': 'ओ',
        'आइ': 'ऐ', 'आउ': 'औ',

        '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी',
        '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ',
        '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ'
    };

    for (let [key, val] of Object.entries(vowelMap)) {
        text = text.split(key).join(val);
    }
    return text;
}

// ==================================================
// 2. गुण / वृद्धि
// ==================================================
function autoGuna(d) {
    return d
        .replace(/ि$/, 'े')
        .replace(/ी$/, 'े')
        .replace(/ु$/, 'ो')
        .replace(/ू$/, 'ो')
        .replace(/ृ$/, 'र्');
}

function autoVriddhi(d) {
    return d
        .replace(/ि$/, 'ै')
        .replace(/ी$/, 'ै')
        .replace(/ु$/, 'ौ')
        .replace(/ू$/, 'ौ')
        .replace(/ृ$/, 'ार्');
}

// ==================================================
// 3. Sandhi Engine (FIXED)
// ==================================================
function applySandhi(word1, word2) {
    if (!word1) return word2;
    if (!word2) return word1;

    let firstChar = word2.charAt(0);
    let w2 = word2.slice(1);

    let isVowel = ['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ'].includes(firstChar);

    // --- Anusvara fix ---
    if ((word1.endsWith('म्') || word1.endsWith('ं')) && !isVowel) {
        return word1.slice(0, -1) + 'ं' + firstChar + w2;
    }

    // --- Consonant + vowel ---
    let last = word1.slice(-1);
    let base = word1.slice(0, -1);

    if ("कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह".includes(last)) {
        if (firstChar === 'अ' || firstChar === 'आ') return base + last + 'ा' + w2;
        if (firstChar === 'इ' || firstChar === 'ई') return base + last + 'े' + w2;
        if (firstChar === 'उ' || firstChar === 'ऊ') return base + last + 'ो' + w2;
        if (firstChar === 'ऋ') return base + last + 'र्' + w2;
    }

    // --- इको यणचि ---
    if ((word1.endsWith('ु') || word1.endsWith('ू')) && isVowel)
        return joinSanskrit(word1.slice(0, -1) + 'व्' + firstChar + w2);

    if ((word1.endsWith('ि') || word1.endsWith('ी')) && isVowel)
        return joinSanskrit(word1.slice(0, -1) + 'य्' + firstChar + w2);

    if ((word1.endsWith('ृ')) && isVowel)
        return joinSanskrit(word1.slice(0, -1) + 'र्' + firstChar + w2);

    // --- ए, ओ rules ---
    if (word1.endsWith('े') && isVowel) return word1.slice(0, -1) + 'य्' + firstChar + w2;
    if (word1.endsWith('ो') && isVowel) return word1.slice(0, -1) + 'व्' + firstChar + w2;

    // --- श्त ---
    if (word1.endsWith('श्') && firstChar === 'त') return word1.slice(0, -2) + 'ष्ट' + w2;

    return word1 + word2;
}

// ==================================================
// 4. DATABASE LOADER (SAFE)
// ==================================================
async function loadDatabase() {
    try {
        const timestamp = Date.now();

        const [dhatusRes, sutrasRes, examplesRes, pratyayasRes] = await Promise.all([
            fetch(`dhatus.json?v=${timestamp}`),
            fetch(`sutras.json?v=${timestamp}`),
            fetch(`examples.json?v=${timestamp}`),
            fetch(`pratyayas.json?v=${timestamp}`)
        ]);

        if (!dhatusRes.ok || !sutrasRes.ok || !examplesRes.ok || !pratyayasRes.ok) {
            throw new Error("JSON missing");
        }

        const dhatusData = await dhatusRes.json();
        const sutrasData = await sutrasRes.json();
        const examplesData = await examplesRes.json();
        const pratyayasData = await pratyayasRes.json();

        sanskritDatabase = { ...dhatusData, ...sutrasData, ...examplesData };
        pratyayaDB = pratyayasData.pratyayaDB || {};

        initializeUI();

    } catch (err) {
        console.error(err);
        alert("डेटा लोड नहीं हुआ");
    }
}

window.onload = loadDatabase;

// ==================================================
// 5. MAIN ENGINE (FIXED)
// ==================================================
function generateKridanta() {
    let dhatuStr = document.getElementById("dhatu")?.value.trim();
    let pratStr = document.getElementById("pratyaya")?.value.trim();

    if (!dhatuStr || !pratStr) {
        alert("धातु और प्रत्यय डालो");
        return;
    }

    let dhatuData = sanskritDatabase.dhatus?.[dhatuStr] || {
        clean: dhatuStr,
        guna: autoGuna(dhatuStr),
        vriddhi: autoVriddhi(dhatuStr),
        isSet: true
    };

    let pratData = pratyayaDB[pratStr] || { real: pratStr, type: "akit" };

    let dhatu = dhatuData.clean;

    // गुण / वृद्धि
    if (pratData.type === "nit") dhatu = dhatuData.vriddhi;
    else if (pratData.type !== "kit") dhatu = dhatuData.guna;

    // Dit fix
    if (pratData.type === "dit") {
        dhatu = dhatu.replace(/[क-ह]्?$/, '');
    }

    // इट् आगम
    let isValadi = /^[क-ह]/.test(pratData.real);
    if (dhatuData.isSet && isValadi) {
        dhatu = applySandhi(dhatu, "इ");
    }

    let result = applySandhi(dhatu, pratData.real);
    result = joinSanskrit(result);

    let output = document.getElementById("finalOutput");
    if (output) output.innerText = result;
}
