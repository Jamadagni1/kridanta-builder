const PaniniEngine = {
    // १. वर्ण संयोजन (व् + ए = वे)
    joinSanskrit: function(text) {
        if (!text) return "";
        const vowelMap = { '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी', '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ', '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ' };
        for (let [key, val] of Object.entries(vowelMap)) { text = text.split(key).join(val); }
        return text;
    },

    // २. गुण कार्य
    autoGuna: function(d) {
        if (d.endsWith('ि') || d.endsWith('ी')) return d.slice(0, -1) + 'े';
        if (d.endsWith('ु') || d.endsWith('ू')) return d.slice(0, -1) + 'ो';
        if (d.endsWith('ृ')) return d.slice(0, -1) + 'र्'; 
        if (d.endsWith('्')) {
            return d.replace(/ि([क-ह]्)$/, 'े$1').replace(/ु([क-ह]्)$/, 'ो$1').replace(/ृ([क-ह]्)$/, 'र्$1');
        }
        return d;
    },

    // ३. सन्धि (अन्वेध फिक्स के साथ)
    applySandhi: function(word1, word2) {
        if (!word1) return word2;
        if (!word2) return word1;

        let w1 = word1.slice(0, -1); 
        let lastChar = word1.slice(-1); 
        let firstChar = word2.charAt(0); 
        let w2 = word2.slice(1); 
        let vowels = "अआइईउऊऋएऐओऔ";

        if (vowels.includes(firstChar)) {
            // इको यणचि (यण् सन्धि)
            if (lastChar === 'ु' || lastChar === 'ू') return w1 + '्' + this.joinSanskrit('व्' + firstChar) + w2;
            if (lastChar === 'ि' || lastChar === 'ी') return w1 + '्' + this.joinSanskrit('य्' + firstChar) + w2;
            
            // अयादि
            if (lastChar === 'े') return w1 + this.joinSanskrit('य्' + firstChar) + w2;
            if (lastChar === 'ो') return w1 + this.joinSanskrit('व्' + firstChar) + w2;
            
            // व्यंजन + स्वर
            if (lastChar === '्') return word1 + firstChar + w2;
        }

        return word1 + word2;
    }
};/**
 * 🛠️ PANINI GRAMMAR ENGINE
 * यहाँ केवल व्याकरण के नियम और पाणिनीय प्रक्रिया होगी।
 */
const PaniniEngine = {
    
    // १. वर्ण संयोजन (व् + ए = वे)
    joinSanskrit: function(text) {
        if (!text) return "";
        const vowelMap = { '्अ': '', '्आ': 'ा', '्इ': 'ि', '्ई': 'ी', '्उ': 'ु', '्ऊ': 'ू', '्ऋ': 'ृ', '्ए': 'े', '्ऐ': 'ै', '्ओ': 'ो', '्औ': 'ौ' };
        for (let [key, val] of Object.entries(vowelMap)) { text = text.split(key).join(val); }
        return text;
    },

    // २. अङ्ग कार्य (गुण/वृद्धि - ७.३.८४, १.१.१)
    autoGuna: function(d) {
        if (d.endsWith('ि') || d.endsWith('ी')) return d.slice(0, -1) + 'े';
        if (d.endsWith('ु') || d.endsWith('ू')) return d.slice(0, -1) + 'ो';
        if (d.endsWith('ृ')) return d.slice(0, -1) + 'र्'; 
        if (d.endsWith('्')) {
            return d.replace(/ि([क-ह]्)$/, 'े$1').replace(/ु([क-ह]्)$/, 'ो$1').replace(/ृ([क-ह]्)$/, 'र्$1');
        }
        return d;
    },

    autoVriddhi: function(d) {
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

    // ३. सन्धि इंजन (६.१.७७ इको यणचि आदि)
    applySandhi: function(word1, word2) {
        if (!word1) return word2;
        if (!word2) return word1;

        let w1 = word1.slice(0, -1); 
        let lastChar = word1.slice(-1); 
        let firstChar = word2.charAt(0); 
        let w2 = word2.slice(1); 
        let isVowel = ['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ'].includes(firstChar);

        // यण् सन्धि (अन्वेध फिक्स यहाँ है)
        if ((lastChar === 'ि' || lastChar === 'ी') && isVowel) return w1 + '्' + this.joinSanskrit('य्' + firstChar) + w2;
        if ((lastChar === 'ु' || lastChar === 'ू') && isVowel) return w1 + '्' + this.joinSanskrit('व्' + firstChar) + w2;
        if ((lastChar === 'ृ' || lastChar === 'ॄ') && isVowel) return w1 + '्' + this.joinSanskrit('र्' + firstChar) + w2;

        // अयादि सन्धि
        if (lastChar === 'े' && isVowel) return w1 + this.joinSanskrit('य्' + firstChar) + w2; 
        if (lastChar === 'ो' && isVowel) return w1 + this.joinSanskrit('व्' + firstChar) + w2;

        // सामान्य मेल
        if (lastChar === '्' && isVowel) return word1 + firstChar + w2;

        return word1 + word2;
    }
};
