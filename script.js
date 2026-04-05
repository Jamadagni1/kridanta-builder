let sanskritDatabase = {};
let pratyayaDB = {}; 

// १. डेटाबेस लोडिंग
async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const [dRes, sRes, eRes, pRes] = await Promise.all([
            fetch(`dhatus.json?v=${timestamp}`),
            fetch(`sutras.json?v=${timestamp}`),
            fetch(`examples.json?v=${timestamp}`),
            fetch(`pratyayas.json?v=${timestamp}`)
        ]);
        if (!dRes.ok) throw new Error("JSON files missing.");

        sanskritDatabase = { ...await dRes.json(), ...await sRes.json(), ...await eRes.json() };
        pratyayaDB = (await pRes.json()).pratyayaDB;
        initializeUI();
    } catch (error) { 
        console.error(error);
        alert("डेटा लोड नहीं हो सका।"); 
    }
}

// २. मुख्य निर्माण प्रक्रिया (Engine का उपयोग करते हुए)
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let rawPratStr = document.getElementById("pratyaya").value.trim().replace(/\s+/g, '');

    if(!dhatuStr || !rawPratStr) return alert("धातु और प्रत्यय लिखें!");

    let steps = [];
    let pratStr = rawPratStr;
    
    // उपसर्ग होने पर ल्यप् आदेश
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`उपसर्ग होने से 'क्त्वा' को 'ल्यप्' हुआ।`);
        pratStr = "ल्यप्";
    }

    let dData = sanskritDatabase.dhatus[dhatuStr] || { clean: dhatuStr, isSet: true };
    let pData = pratyayaDB[pratStr] || { real: pratStr, type: "akit" };
    let activeD = dData.clean || dhatuStr;

    // इंजन का उपयोग: गुण/वृद्धि
    if (pData.type === "kit" || pData.type === "ngit") {
        steps.push(`क्ङिति च: गुण निषेध।`);
    } else if (pData.type.includes("nit")) {
        activeD = PaniniEngine.autoVriddhi(activeD);
        steps.push(`वृद्धि कार्य हुआ -> ${activeD}`);
    } else {
        activeD = PaniniEngine.autoGuna(activeD);
        steps.push(`गुण कार्य हुआ -> ${activeD}`);
    }

    // इंजन का उपयोग: सन्धि
    let res = PaniniEngine.applySandhi(activeD, pData.real);
    
    // इंजन का उपयोग: उपसर्ग मेल
    if (upa) {
        let uBase = upa === "आङ्" ? "आ" : upa;
        res = PaniniEngine.applySandhi(uBase, res);
    }

    // अंतिम आउटपुट
    let final = PaniniEngine.joinSanskrit(res);
    if (pData.gender === "m") final += "ः";

    document.getElementById("finalOutput").innerText = final;
    document.getElementById("prakriyaSteps").innerHTML = steps.map(s => `<li>${s}</li>`).join("");
    document.getElementById("resultSection").classList.add("active");
}

// ३. UI Helpers
function initializeUI() {
    // यहाँ आप अपने पुराने Dropdown और Sutra List भरने वाले कोड को रखें
    // (जैसा कि आपने पिछले कोड में दिया था)
    let dList = document.getElementById("dhatuList");
    if (dList && sanskritDatabase.dhatus) {
        Object.keys(sanskritDatabase.dhatus).forEach(k => dList.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
}

function togglePrakriya() { document.getElementById("prakriyaBox").classList.toggle("show"); }
function toggleDark() { document.body.classList.toggle("dark"); }
window.onload = loadDatabase;
