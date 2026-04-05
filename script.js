// १. वर्ण संयोजन: हलन्त को स्वरों से जोड़ना
function joinSanskrit(text) {
    if (!text) return "";
    // स्वर मात्राओं का मानचित्र
    const vowelMap = { '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी', '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ', '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ' };
    for (let [key, val] of Object.entries(vowelMap)) { 
        text = text.split(key).join(val); 
    }
    return text;
}

// २. शुद्ध सन्धि इंजन (अन्वेध फिक्स के साथ)
function applySandhi(word1, word2) {
    if (!word1) return word2;
    if (!word2) return word1;

    let w1 = word1.slice(0, -1); // अंतिम स्वर से पहले का हिस्सा
    let last = word1.slice(-1);    // अंतिम स्वर
    let first = word2.charAt(0);   // प्रत्यय का पहला वर्ण
    let w2 = word2.slice(1);       // प्रत्यय का बाकी हिस्सा
    let vowels = "अआइईउऊऋएऐओऔ";

    // --- ६.१.७७ इको यणचि ---
    // यदि 'उ' के बाद कोई स्वर आए (जैसे अनु + एध)
    if ((last === 'ु' || last === 'ू') && vowels.includes(first)) {
        // अन् + व् + ए (मात्रा) + ध = अन्वेध
        return w1 + "व्" + first + w2; 
    }
    // यदि 'इ' के बाद कोई स्वर आए (जैसे प्रति + एक)
    if ((last === 'ि' || last === 'ी') && vowels.includes(first)) {
        return w1 + "य्" + first + w2;
    }

    // --- सामान्य व्यंजन + स्वर मेल ---
    let consonants = "कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह";
    if (consonants.includes(last) && vowels.includes(first)) {
        return last + "्" + first + w2;
    }

    return word1 + word2;
}

// ३. मुख्य सिद्ध करने वाला फंक्शन (generateKridanta) के अंत में यह सुधारें
function generateKridanta() {
    // ... (बाकी कोड पुराना रहेगा) ...
    
    // अंत में परिणाम को 'Join' करना न भूलें
    let res = applySandhi(activeDhatu, pData.real);
    
    // उपसर्ग होने पर सन्धि
    if (upa) {
        let uBase = upa === "आङ्" ? "आ" : upa;
        res = applySandhi(uBase, res);
    }

    // सबसे अंत में मात्राओं को जोड़ें
    let finalMerged = joinSanskrit(res);

    document.getElementById("finalOutput").innerText = finalMerged;
    // ... (बाकी कोड) ...
}
