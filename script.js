let sanskritDatabase = {};
let pratyayaDB = {}; 

async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const files = ['dhatus.json', 'sutras.json', 'examples.json', 'pratyayas.json'];
        const [d, s, e, p] = await Promise.all(files.map(f => fetch(`${f}?v=${timestamp}`).then(res => res.json())));
        
        sanskritDatabase = { ...d, ...s, ...e };
        pratyayaDB = p.pratyayaDB || {};
        
        initializeUI();
    } catch (err) { 
        console.error("Data Load Error:", err);
    }
}

function initializeUI() {
    // १. उपसर्ग लिस्ट भरना
    const upaList = document.getElementById("upaList");
    if (upaList && sanskritDatabase.upasargas) {
        sanskritDatabase.upasargas.forEach(u => upaList.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`));
    }
    // २. धातु लिस्ट भरना
    const dList = document.getElementById("dhatuList");
    if (dList && sanskritDatabase.dhatus) {
        Object.keys(sanskritDatabase.dhatus).forEach(k => dList.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    // ३. प्रत्यय लिस्ट भरना
    const pList = document.getElementById("pratList");
    if (pList && pratyayaDB) {
        Object.keys(pratyayaDB).forEach(k => pList.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    // ४. सूत्र लिस्ट भरना
    const container = document.getElementById("sutraDropdown");
    if (container && sanskritDatabase.pada_1_1) {
        container.innerHTML = "";
        sanskritDatabase.pada_1_1.forEach(s => {
            container.insertAdjacentHTML('beforeend', `<div class="sutra-item"><div class="sutra-header sanskrit-text" onclick="toggleAccordion(event, this)">[${s.id}] ${s.name}</div><div class="sutra-desc sanskrit-text">${s.desc}</div></div>`);
        });
    }
}

function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let pratStr = document.getElementById("pratyaya").value.trim();

    if(!dhatuStr || !pratStr) return alert("धातु और प्रत्यय भरें!");

    let steps = [];
    let dData = sanskritDatabase.dhatus[dhatuStr] || { clean: dhatuStr, isSet: true };
    let pData = pratyayaDB[pratStr] || { real: pratStr, type: "akit" };
    let activeD = dData.clean || dhatuStr;

    // इंजन का उपयोग
    if (pData.type === "kit" || pData.type === "ngit") {
        steps.push(`क्ङिति च: गुण निषेध।`);
    } else {
        activeD = PaniniEngine.autoGuna(activeD);
        steps.push(`गुण कार्य हुआ -> ${activeD}`);
    }

    let res = PaniniEngine.applySandhi(activeD, pData.real);
    
    if (upa) {
        let uBase = upa === "आङ्" ? "आ" : upa;
        res = PaniniEngine.applySandhi(uBase, res);
    }

    let final = PaniniEngine.joinSanskrit(res);
    if (pData.gender === "m") final += "ः";

    document.getElementById("finalOutput").innerText = final;
    document.getElementById("prakriyaSteps").innerHTML = steps.map(s => `<li>${s}</li>`).join("");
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
