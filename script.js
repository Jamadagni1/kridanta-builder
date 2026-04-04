let sanskritDatabase = {};
let pratyayaDB = {}; 

// १. डेटाबेस लोडिंग
async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const [dhatusRes, sutrasRes, examplesRes, pratyayasRes] = await Promise.all([
            fetch(`dhatus.json?v=${timestamp}`),
            fetch(`sutras.json?v=${timestamp}`),
            fetch(`examples.json?v=${timestamp}`),
            fetch(`pratyayas.json?v=${timestamp}`)
        ]);

        if (!dhatusRes.ok || !sutrasRes.ok || !examplesRes.ok || !pratyayasRes.ok) throw new Error("JSON files missing.");

        const dhatusData = await dhatusRes.json();
        const sutrasData = await sutrasRes.json();
        const examplesData = await examplesRes.json();
        const pratyayasData = await pratyayasRes.json();

        sanskritDatabase = { ...dhatusData, ...sutrasData, ...examplesData };
        pratyayaDB = pratyayasData.pratyayaDB;
        initializeUI();
    } catch (error) { 
        console.error(error);
        alert("डेटा लोड नहीं हो सका।"); 
    }
}

// २. UI को भरना (Dropdowns)
function initializeUI() {
    // Upasargas
    let upaList = document.getElementById("upaList");
    if (upaList && sanskritDatabase.upasargas) {
        upaList.innerHTML = '<option value="">कोई उपसर्ग नहीं</option>';
        sanskritDatabase.upasargas.forEach(u => upaList.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`));
    }
    // Dhatus
    let dhatuList = document.getElementById("dhatuList");
    if (dhatuList && sanskritDatabase.dhatus) {
        dhatuList.innerHTML = '<option value="">धातु चुनें...</option>';
        for (let key in sanskritDatabase.dhatus) dhatuList.insertAdjacentHTML('beforeend', `<option value="${key}">${sanskritDatabase.dhatus[key].label}</option>`);
    }
    // Pratyayas
    let pratList = document.getElementById("pratList");
    if (pratList && pratyayaDB) {
        pratList.innerHTML = '<option value="">प्रत्यय चुनें...</option>';
        for (let key in pratyayaDB) pratList.insertAdjacentHTML('beforeend', `<option value="${key}">${key}</option>`);
    }
    // Sutra Accordion (Logic remains same but simplified)
    // ... (Sutra rendering code)
}

// ३. मुख्य इंजन कॉल (सिद्ध प्रक्रिया)
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim().replace(/\s+/g, '');

    if(!dhatuStr || !rawPratStr) return alert("धातु और प्रत्यय भरें!");

    let steps = [];
    let pratStr = rawPratStr;
    
    // १.१.३७ समासेऽनञ्पूर्वे क्त्वो ल्यप्
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`[७.१.३७] उपसर्ग होने से 'क्त्वा' के स्थान पर 'ल्यप्' हुआ।`);
        pratStr = "ल्यप्";
    }

    let dhatuData = sanskritDatabase.dhatus ? sanskritDatabase.dhatus[dhatuStr] : { isSet: true, clean: dhatuStr };
    let activeDhatu = dhatuData.clean || dhatuStr;
    let pratData = pratyayaDB[pratStr] || { real: pratStr, type: "akit", lopa: "अज्ञात" };

    // इत्-लोप स्टेप
    steps.push(`<b>इत्-लोप:</b> प्रत्यय का शुद्ध रूप '<b>${pratData.real}</b>' बचा।`);

    // गुण-वृद्धि इंजन (AshtadhyayiEngine के प्रयोग से)
    if (pratData.type === "kit" || pratData.type === "ngit") {
        steps.push(`[१.१.५] क्ङिति च: गुण/वृद्धि निषेध।`);
    } else if (pratData.type.includes("nit")) {
        activeDhatu = PaniniEngine.applyVriddhi(activeDhatu);
        steps.push(`वृद्धि कार्य -> <b>${activeDhatu}</b>`);
    } else {
        activeDhatu = PaniniEngine.applyGuna(activeDhatu);
        steps.push(`गुण कार्य -> <b>${activeDhatu}</b>`);
    }

    // इट्-आगम नियम
    let itAgama = (dhatuData.isSet && !['अ','आ','इ','ई','उ','ऊ'].includes(pratData.real.charAt(0)) && pratStr !== "ल्यप्");
    
    // सन्धि इंजन का प्रयोग
    let baseForm = itAgama ? PaniniEngine.applySandhi(activeDhatu, "इ" + pratData.real) : PaniniEngine.applySandhi(activeDhatu, pratData.real);
    baseForm = PaniniEngine.joinSanskrit(baseForm);

    // उपसर्ग सन्धि
    let finalForm = upa ? PaniniEngine.applySandhi(upa === "आङ्" ? "आ" : upa, baseForm) : baseForm;
    finalForm = PaniniEngine.joinSanskrit(finalForm);

    // रिजल्ट दिखाएँ
    document.getElementById("finalOutput").innerText = finalForm;
    document.getElementById("prakriyaSteps").innerHTML = steps.map((s, i) => `<li class='step-item'>${i+1}. ${s}</li>`).join("");
    document.getElementById("resultSection").classList.add("active");
}

window.onload = loadDatabase;

// ... (Toggle/Search UI Functions)
