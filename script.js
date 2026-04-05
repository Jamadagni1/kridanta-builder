let sanskritDatabase = {};
let pratyayaDB = {}; 

// ==================================================
// 1. JOIN
// ==================================================
function joinSanskrit(text) {
    const map = {
        'अअ': 'आ', 'अइ': 'ए', 'अउ': 'ओ',
        'आइ': 'ऐ', 'आउ': 'औ',

        '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी',
        '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ',
        '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ'
    };

    for (let k in map) {
        text = text.split(k).join(map[k]);
    }
    return text;
}

// ==================================================
// 2. GUNA / VRIDDHI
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
// 3. SANDHI (FIXED)
// ==================================================
function applySandhi(word1, word2) {
    if (!word1) return word2;
    if (!word2) return word1;

    let first = word2.charAt(0);
    let rest = word2.slice(1);

    let vowels = ['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ'];
    let isVowel = vowels.includes(first);

    // anusvara
    if ((word1.endsWith('म्') || word1.endsWith('ं')) && !isVowel) {
        return word1.slice(0, -1) + 'ं' + first + rest;
    }

    let last = word1.slice(-1);
    let base = word1.slice(0, -1);

    if ("कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह".includes(last)) {
        if (first === 'अ' || first === 'आ') return base + last + 'ा' + rest;
        if (first === 'इ' || first === 'ई') return base + last + 'े' + rest;
        if (first === 'उ' || first === 'ऊ') return base + last + 'ो' + rest;
        if (first === 'ऋ') return base + last + 'र्' + rest;
    }

    // iko yan
    if ((word1.endsWith('ु') || word1.endsWith('ू')) && isVowel)
        return joinSanskrit(word1.slice(0, -1) + 'व्' + first + rest);

    if ((word1.endsWith('ि') || word1.endsWith('ी')) && isVowel)
        return joinSanskrit(word1.slice(0, -1) + 'य्' + first + rest);

    if (word1.endsWith('ृ') && isVowel)
        return joinSanskrit(word1.slice(0, -1) + 'र्' + first + rest);

    if (word1.endsWith('े') && isVowel)
        return word1.slice(0, -1) + 'य्' + first + rest;

    if (word1.endsWith('ो') && isVowel)
        return word1.slice(0, -1) + 'व्' + first + rest;

    if (word1.endsWith('श्') && first === 'त')
        return word1.slice(0, -2) + 'ष्ट' + rest;

    return word1 + word2;
}

// ==================================================
// 4. DATABASE LOADER (DEBUG VERSION)
// ==================================================
async function loadDatabase() {
    try {
        console.log("🔄 Loading database...");

        const files = [
            "dhatus.json",
            "sutras.json",
            "examples.json",
            "pratyayas.json"
        ];

        // check each file
        for (let f of files) {
            let res = await fetch(f);
            console.log(`📁 ${f} →`, res.status);

            if (!res.ok) {
                throw new Error(`${f} not found (status ${res.status})`);
            }
        }

        // load JSON
        const [dh, su, ex, pr] = await Promise.all(
            files.map(f => fetch(f).then(r => r.json()))
        );

        sanskritDatabase = { ...dh, ...su, ...ex };
        pratyayaDB = pr.pratyayaDB || {};

        console.log("✅ Database loaded successfully");
        console.log(sanskritDatabase);

        initializeUI();

    } catch (err) {
        console.error("❌ LOAD ERROR:", err);
        alert("डेटा लोड नहीं हुआ:\n" + err.message);
    }
}

window.onload = loadDatabase;

// ==================================================
// 5. MAIN ENGINE
// ==================================================
function generateKridanta() {
    let dhatu = document.getElementById("dhatu")?.value.trim();
    let prat = document.getElementById("pratyaya")?.value.trim();

    if (!dhatu || !prat) {
        alert("धातु और प्रत्यय डालो");
        return;
    }

    let dhData = sanskritDatabase.dhatus?.[dhatu] || {
        clean: dhatu,
        guna: autoGuna(dhatu),
        vriddhi: autoVriddhi(dhatu),
        isSet: true
    };

    let prData = pratyayaDB[prat] || { real: prat, type: "akit" };

    let base = dhData.clean;

    if (prData.type === "nit") base = dhData.vriddhi;
    else if (prData.type !== "kit") base = dhData.guna;

    // dit fix
    if (prData.type === "dit") {
        base = base.replace(/[क-ह]्?$/, '');
    }

    // it-agama
    let isValadi = /^[क-ह]/.test(prData.real);
    if (dhData.isSet && isValadi) {
        base = applySandhi(base, "इ");
    }

    let result = applySandhi(base, prData.real);
    result = joinSanskrit(result);

    let out = document.getElementById("finalOutput");
    if (out) out.innerText = result;

    console.log("✅ Result:", result);
}
