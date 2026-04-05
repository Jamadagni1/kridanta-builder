function applySandhi(word1, word2) {
    if (!word1) return word2;
    if (!word2) return word1;

    let w1 = word1.slice(0, -1); 
    let lastChar = word1.slice(-1); 
    let firstChar = word2.charAt(0); 
    let w2 = word2.slice(1); 

    let isVowel = ['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ'].includes(firstChar);
    let isConsonantWithImplicitA = "कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह".includes(lastChar);

    if (isConsonantWithImplicitA) {
        if (firstChar === 'अ' || firstChar === 'आ') return w1 + lastChar + 'ा' + w2; 
        if (firstChar === 'इ' || firstChar === 'ई') return w1 + lastChar + 'े' + w2; 
        if (firstChar === 'उ' || firstChar === 'ऊ') return w1 + lastChar + 'ो' + w2; 
        if (firstChar === 'ऋ') return w1 + lastChar + 'र्' + w2; 
        if (firstChar === 'ए' || firstChar === 'ऐ') return w1 + lastChar + 'ै' + w2;
        if (firstChar === 'ओ' || firstChar === 'औ') return w1 + lastChar + 'ौ' + w2;
    }

    // --- ६.१.७७ इको यणचि (अन्वेध फिक्स यहाँ है) ---
    // joinSanskrit को यहाँ अंदर कॉल करना होगा ताकि 'व्' और स्वर तुरंत जुड़ें
    if ((lastChar === 'ु' || lastChar === 'ू') && isVowel) return w1 + joinSanskrit('व्' + firstChar) + w2;
    if ((lastChar === 'ि' || lastChar === 'ी') && isVowel) return w1 + joinSanskrit('य्' + firstChar) + w2;
    if ((lastChar === 'ृ' || lastChar === 'ॄ') && isVowel) return w1 + joinSanskrit('र्' + firstChar) + w2;

    if (lastChar === 'े' && isVowel) return w1 + joinSanskrit('य्' + firstChar) + w2; 
    if (lastChar === 'ै' && isVowel) return w1 + joinSanskrit('ाय्' + firstChar) + w2;
    if (lastChar === 'ो' && isVowel) return w1 + joinSanskrit('व्' + firstChar) + w2;
    if (lastChar === 'ौ' && isVowel) return w1 + joinSanskrit('ाव्' + firstChar) + w2;

    if (lastChar === 'म्' && !isVowel) return w1 + 'ं' + firstChar + w2;

    if (lastChar === 'श्' && firstChar === 'त') return w1 + 'ष्ट' + w2; 
    if (lastChar === 'च्' && firstChar === 'त') return w1 + 'क्त' + w2; 
    if (lastChar === 'ज्' && firstChar === 'त') return w1 + 'क्त' + w2; 

    return word1 + word2;
}
