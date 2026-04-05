let sanskritDatabase = {};
let pratyayaDB = {}; 

// १. डेटा लोड करना
async function loadDatabase() {
    try {
        const timestamp = new Date().getTime();
        const files = ['dhatus.json', 'sutras.json', 'examples.json', 'pratyayas.json'];
        const [d, s, e, p] = await Promise.all(files.map(f => fetch(`${f}?v=${timestamp}`).then(res => res.json())));
        
        sanskritDatabase = { ...d, ...s, ...e };
        pratyayaDB = p.pratyayaDB || {};
        
        initializeUI();
    } catch (err) { 
        console.error("Load Error:", err);
    }
}

// २. UI सेटअप
function initializeUI() {
    const upaList = document.getElementById("upaList");
    if (upaList && sanskritDatabase.upasargas) {
        upaList.innerHTML = '<option value="">कोई उपसर्ग नहीं</option>';
        sanskritDatabase.upasargas.forEach(u => upaList.insertAdjacentHTML('beforeend', `<option value="${u.id}">${u.label}</option>`));
    }
    const dList = document.getElementById("dhatuList");
    if (dList && sanskritDatabase.dhatus) {
        dList.innerHTML = '<option value="">धातु चुनें...</option>';
        Object.keys(sanskritDatabase.dhatus).forEach(k => dList.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    const pList = document.getElementById("pratList");
    if (pList && pratyayaDB) {
        pList.innerHTML = '<option value="">प्रत्यय चुनें...</option>';
        Object.keys(pratyayaDB).forEach(k => pList.insertAdjacentHTML('beforeend', `<option value="${k}">${k}</option>`));
    }
    const container = document.getElementById("sutraDropdown");
    if (container) {
        container.innerHTML = "";
        const keys = ['samjnaSutras', 'pada_1_1', 'pada_8_4'];
        keys.forEach(k => {
            if(sanskritDatabase[k]) {
                sanskritDatabase[k].forEach(s => {
                    container.insertAdjacentHTML('beforeend', `<div class="sutra-item"><div class="sutra-header sanskrit-text" onclick="toggleAccordion(event, this)">[${s.id}] ${s.name}</div><div class="sutra-desc sanskrit-text">${s.desc}</div></div>`);
                });
            }
        });
    }
}

// ३. मुख्य शब्द निर्माण
function generateKridanta() {
    let upa = document.getElementById("upasarga").value.trim();
    let dhatuStr = document.getElementById("dhatu").value.trim();
    let pratStr = document.getElementById("pratyaya").value.trim();

    if(!dhatuStr || !pratStr) return alert("धातु और प्रत्यय भरें!");

    let steps = [];
    let dData = sanskritDatabase.dhatus[dhatuStr] || { clean: dhatuStr, isSet: true };
    let pData = pratyayaDB[pratStr] || { real: pratStr, type: "akit" };
    let activeD = dData.clean || dhatuStr;

    // गुण कार्य
    if (pData.type === "kit" || pData.type === "ngit") {
        steps.push(`क्ङिति च: गुण निषेध।`);
    } else {
        activeD = PaniniEngine.autoGuna(activeD);
        steps.push(`गुण कार्य हुआ -> ${activeD}`);
    }

    // सन्धि
    let res = PaniniEngine.applySandhi(activeD, pData.real);
    
    // उपसर्ग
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

// ४. सर्च और अन्य फंक्शन्स
function performSearch() {
    let query = document.getElementById("searchInput").value.trim();
    let resultsDiv = document.getElementById("searchResults");
    if (!query || !sanskritDatabase.examples) return;

    let matched = sanskritDatabase.examples.filter(item => item.ex.includes(query));
    resultsDiv.innerHTML = matched.map(m => `<div class="result-card"><div class="ex-text sanskrit-text">${m.ex}</div><div class="su-text">सूत्र: ${m.sutra}</div></div>`).join("");
}

function togglePrakriya() { document.getElementById("prakriyaBox").classList.toggle("show"); }
function toggleAccordion(e, el) { e.stopPropagation(); el.parentElement.classList.toggle("active"); }
function toggleSutraDropdown(e) { e.stopPropagation(); document.getElementById("sutraDropdown").classList.toggle("show"); }
function toggleMobileMenu() { document.getElementById("nav-menu").classList.toggle("active"); }
function closeMobileMenu() { document.getElementById("nav-menu").classList.remove("active"); }
function toggleDark() { document.body.classList.toggle("dark"); }
function openSearchModal() { document.getElementById("searchModal").style.display = "block"; }
function closeSearchModal() { document.getElementById("searchModal").style.display = "none"; }

window.onload = loadDatabase;
