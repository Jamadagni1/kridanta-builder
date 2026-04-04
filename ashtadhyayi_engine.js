/**
 * Ashtadhyayi Engine - व्याकरण के नियम
 */
const PaniniEngine = {
    // १. वर्ण संयोजन (Vowel Joiner)
    joinSanskrit: function(text) {
        if (!text) return "";
        const vowelMap = { '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी', '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ', '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ' };
        for (let [key, val] of Object.entries(vowelMap)) { text = text.split(key).join(val); }
        return text;
    },

    // २. गुण कार्य (१.१.२)
    applyGuna: function(d) {
        if (d.endsWith('ि') || d.endsWith('ी')) return d.slice(0, -1) + 'े';
        if (d.endsWith('ु') || d.endsWith('ू')) return d.slice(0, -1) + 'ो';
        if (d.endsWith('ृ')) return d.slice(0, -1) + 'र्'; 
        if (d.endsWith('्')) {
            return d.replace(/ि([क-ह]्)$/, 'े$1').replace(/ु([क-ह]्)$/, 'ो$1').replace(/ृ([क-ह]्)$/, 'र्$1');
        }
        return d; 
    },

    // ३. वृद्धि कार्य (१.१.१)
    applyVriddhi: function(d) {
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
    },

    // ४. सन्धि नियम (इको यणचि आदि)
    applySandhi: function(word1, word2) {
        if (!word1) return word2;
        if (!word2) return word1;

        let w1 = word1.slice(0, -1); 
        let lastChar = word1.slice(-1); 
        let firstChar = word2.charAt(0); 
        let w2 = word2.slice(1); 

        let isVowel = "अआइईउऊऋएऐओऔ".includes(firstChar);
        let isConsonantWithA = "कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह".includes(lastChar);

        // अक् सवर्णे दीर्घः / गुण सन्धि
        if (isConsonantWithA) {
            if (firstChar === 'अ' || firstChar === 'आ') return w1 + lastChar + 'ा' + w2; 
            if (firstChar === 'इ' || firstChar === 'ई') return w1 + lastChar + 'े' + w2; 
            if (firstChar === 'उ' || firstChar === 'ऊ') return w1 + lastChar + 'ो' + w2; 
            if (firstChar === 'ऋ') return w1 + lastChar + 'र्' + w2; 
        }

        // ६.१.७७ इको यणचि
        if ((lastChar === 'ि' || lastChar === 'ी') && isVowel) return w1 + '्' + 'य्' + firstChar + w2;
        if ((lastChar === 'ु' || lastChar === 'ू') && isVowel) return w1 + '्' + 'व्' + firstChar + w2;
        if ((lastChar === 'ृ' || lastChar === 'ॄ') && isVowel) return w1 + '्' + 'र्' + firstChar + w2;

        // अन्य कुत्व/ष्टुत्व
        if (lastChar === 'श्' && firstChar === 'त') return w1 + 'ष्ट' + w2; 
        if (lastChar === 'च्' && firstChar === 'त') return w1 + 'क्त' + w2; 
        if (lastChar === 'ज्' && firstChar === 'त') return w1 + 'क्त' + w2; 

        return word1 + word2;
    }
};

window.PaniniEngine = PaniniEngine; // ग्लोबल एक्सेस सुनिश्चित करें
