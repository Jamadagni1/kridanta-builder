let sanskritDatabase = {};
let pratyayaDB = {};

// Responsive menu toggle (for .hamburger and .menu-mini-btn)
document.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".hamburger, .menu-mini-btn");
    if (btn) {
        ev.preventDefault();
        const header = document.querySelector("header");
        if (!header) return;
        header.classList.toggle("nav-open");
        const nav = header.querySelector("nav");
        if (nav) nav.classList.toggle("show-mobile");
    }
});

// Hinglish / common word mappings - for casual English spellings of Hindi/Sanskrit words
const hinglishWordMap = {
    "ram": "राम", "krishna": "कृष्ण", "shiva": "शिव", "ganesh": "गणेश",
    "hanuman": "हनुमान", "vishnu": "विष्णु", "brahma": "ब्रह्मा",
    "agni": "अग्नि", "vayu": "वायु", "indra": "इन्द्र", "surya": "सूर्य",
    "ganga": "गङ्गा", "yama": "यम", "kama": "काम", "dharma": "धर्म",
    "karma": "कर्म", "yoga": "योग", "mantra": "मन्त्र", "veda": "वेद",
    "rishi": "ऋषि", "guru": "गुरु", "pandit": "पण्डित", "swami": "स्वामी",
    "bhagwan": "भगवान", "deva": "देव", "devi": "देवी", "dev": "देव",
    "raja": "राजा", "rani": "रानी", "putra": "पुत्र", "kanya": "कन्या",
    "griha": "गृह", "nagar": "नगर", "pura": "पुर", "desh": "देश",
    "nadi": "नदी", "pani": "पानी", "aakash": "आकाश", "dharti": "धरती",
    "mata": "माता", "pita": "पिता", "bhaai": "भाई", "bhaiya": "भैया",
    "behen": "बहन", "didi": "दीदी",
    "mandir": "मन्दिर", "pustak": "पुस्तक", "shala": "शाला",
    "vaidya": "वैद्य", "chikitsa": "चिकित्सा", "aushadhi": "औषधि",
    "bhojan": "भोजन", "jal": "जल", "anna": "अन्न", "phool": "फूल", "pushp": "पुष्प",
    "pav": "पाव", "kitab": "किताब", "kursi": "कुर्सी",
    "darwaza": "दरवाज़ा", "khidki": "खिड़की", "chhatri": "छतरी",
    "baaraat": "बारात", "shadi": "शादी", "tyohar": "त्योहार",
    "sabha": "सभा", "samiti": "समिति", "sena": "सेना",
    "rajya": "राज्य", "raj": "राज", "maharaja": "महाराजा",
    "yuva": "युवा", "balak": "बालक", "stri": "स्त्री",
    "purush": "पुरुष", "manushya": "मनुष्य", "jeev": "जीव",
    "jeevan": "जीवन", "mrit": "मृत", "mrityu": "मृत्यु",
    "sukh": "सुख", "dukh": "दुख", "prem": "प्रेम", "pyar": "प्यार",
    "dosti": "दोस्ती", "saheli": "सहेली", "baba": "बाबा", "babaji": "बाबाजी",
    "acharya": "आचार्य", "vidwan": "विद्वान", "mahila": "महिला",
    "nari": "नारी", "kumari": "कुमारी", "pati": "पति", "patni": "पत्नी",
    "santan": "सन्तान", "kul": "कुल", "vansh": "वंश", "parivar": "परिवार",
    "ghar": "घर", "makhan": "मक्खन", "dahi": "दही",
    "chawal": "चावल", "roti": "रोटी", "dal": "दाल", "sabzi": "सब्ज़ी",
    "phoolgobhi": "फूलगोभी", "pyaaz": "प्याज़", "adrak": "अदरक",
    "lehsun": "लहसुन", "haldi": "हल्दी", "mirch": "मिर्च",
    "namak": "नमक", "shakkar": "शक्कर", "chini": "चीनी",
    "kapur": "कपूर", "agarbatti": "अगरबत्ती", "deepak": "दीपक",
    "diya": "दीया", "pooja": "पूजा", "puja": "पूजा", "aarti": "आरती",
    "jaap": "जाप", "japa": "जाप",
    "tapasya": "तपस्या", "sadhana": "साधना", "ashram": "आश्रम",
    "teerth": "तीर्थ", "sthal": "स्थल", "kshetra": "क्षेत्र", "pavitra": "पवित्र",
    "shuddh": "शुद्ध", "sundar": "सुन्दर", "sundarta": "सुन्दरता", "khoobsurat": "खूबसूरत",
    "bada": "बड़ा", "bara": "बड़ा", "chota": "छोटा", "lamba": "लंबा",
    "achha": "अच्छा", "bura": "बुरा", "tez": "तेज", "dheere": "धीरे",
    "galat": "गलत", "sahi": "सही", "thik": "ठीक",
    "haan": "हाँ", "nahin": "नहीं", "nahi": "नहीं", "ji": "जी",
    "kya": "क्या", "kaise": "कैसे", "kab": "कब", "kahan": "कहाँ",
    "kaun": "कौन", "kyon": "क्यों", "kitna": "कितना",
    "mitr": "मित्र", "shatru": "शत्रु", "shishya": "शिष्य",
    "pandita": "पण्डिता", "panditji": "पण्डितजी", "swamiji": "स्वामीजी",
    "sakhi": "सखी", "tau": "ताऊ", "bua": "बुआ",
    "nana": "नाना", "nani": "नानी", "dada": "दादा", "dadi": "दादी",
    "fufa": "फूफा", "fufi": "फूफी",
    "chacha": "चाचा", "chachi": "चाची", "mama": "मामा", "mausi": "मौसी",
    "saas": "सास", "sasur": "ससुर", "maulana": "मौलाना",
    "yatra": "यात्रा", "darshan": "दर्शन", "prasad": "प्रसाद",
    "bhajan": "भजन", "kirtan": "कीर्तन", "sankirtan": "संकीर्तन",
    "homa": "होम", "yajna": "यज्ञ", "havan": "हवन", "upasana": "उपासना",
    "bhakti": "भक्ति", "jnana": "ज्ञान", "vairagya": "वैराग्य",
    "moksha": "मोक्ष", "nirvana": "निर्वाण", "samadhi": "समाधि",
    "prana": "प्राण", "chakra": "चक्र", "kundalini": "कुण्डलिनी",
    "tantra": "तंत्र", "tantr": "तंत्र", "mudra": "मुद्रा", "asana": "आसन",
    "pranayam": "प्राणायाम", "dhyana": "ध्यान",
    "siddhi": "सिद्धि", "siddha": "सिद्ध", "siddh": "सिद्ध",
    "shakti": "शक्ति", "shaktiman": "शक्तिमान", "shanti": "शान्ति",
    "om": "ॐ", "swastika": "स्वस्तिक", "kalash": "कलश",
    "purnakumbh": "पूर्णकुंभ", "toran": "तोरण",
    "rangoli": "रंगोली", "alpana": "अल्पना",
    "mehendi": "मेहंदी", "sindoor": "सिन्दूर",
    "mangalsutra": "मंगलसूत्र", "bichhiya": "बिछिया",
    "payal": "पायल", "kada": "कड़ा", "kangna": "कंगन",
    "nath": "नथ", "laung": "लौंग",
    "gopi": "गोपी", "radha": "राधा",
    "arjun": "अर्जुन", "bheem": "भीम", "yudh": "युद्ध",
    "dron": "द्रोण", "ashwathama": "अश्वथामा", "karna": "कर्ण",
    "duryodhan": "दुर्योधन", "shakuni": "शकुनि",
    "bhishma": "भीष्म", "parashuram": "परशुराम",
    "ramayan": "रामायण", "mahabharat": "महाभारत",
    "puran": "पुराण", "upanishad": "उपनिषद",
    "bhagvadgita": "भगवद्गीता", "vedant": "वेदांत",
    "mimansa": "मीमांसा", "nyaya": "न्याय",
    "vaiseshik": "वैशेषिक", "samkhya": "सांख्य",
    "yogasutra": "योगसूत्र", "ashtang": "अष्टांग",
    "hath": "हठ", "nadi": "नाड़ी", "shushumna": "सुषुम्णा",
    "ida": "इडा", "pingla": "पिङ्गला", "bindu": "बिंदु",
    "mandala": "मण्डल", "yantra": "यंत्र", "beej": "बीज", "bij": "बीज",
    "naga": "नाग", "yaksha": "यक्ष", "rakshas": "राक्षस",
    "asura": "असुर", "danav": "दानव", "ravan": "रावण",
    "meghnad": "मेघनाद", "kumbhkaran": "कुम्भकरण",
    "vibhishan": "विभीषण", "shurpanakha": "शूर्पणखा",
    "tulsidas": "तुलसीदास", "kabir": "कबीर", "meerabai": "मीराबाई",
    "tukaram": "तुकाराम", "narsinh": "नरसिंह", "surdas": "सूरदास",
    "chaitanya": "चैतन्य", "ramanuj": "रामानुज", "madhav": "माधव",
    "adiguru": "आदिगुरु", "shankar": "शंकर", "ramkrishna": "रामकृष्ण",
    "vivekanand": "विवेकानंद", "chinmayanand": "चिन्मयानंद",
    "satya": "सत्य", "ahinsa": "अहिंसा", "karuna": "करुणा",
    "daya": "दया", "kshama": "क्षमा", "dhairya": "धैर्य",
    "virya": "वीर्य", "samta": "समता", "tyag": "त्याग",
    "aparigraha": "अपरिग्रह", "asteya": "अस्तेय", "brahmacharya": "ब्रह्मचर्य",
    "sauch": "शौच", "santosha": "संतोष", "tap": "तप",
    "swadhyay": "स्वाध्याय", "ishwar": "ईश्वरप्रणिधान",
    "yama": "यम", "niyam": "नियम", "pratyahar": "प्रत्याहार", "dharana": "धारणा",
    "prakriti": "प्रकृति", "purusha": "पुरुष", "triguna": "त्रिगुण",
    "sattva": "सत्त्व", "rajas": "रजस्", "tamas": "तमस्",
    "maya": "माया", "avidya": "अविद्या", "vidya": "विद्या",
    "moha": "मोह", "lobh": "लोभ", "krodh": "क्रोध",
    "mada": "मद", "matsarya": "मत्सर्य", "rag": "राग",
    "dwesh": "द्वेष", "bhay": "भय", "vishad": "विषाद",
    "chinta": "चिंता", "udveg": "उद्वेग", "nirvikar": "निर्विकार",
    "stithpragya": "स्थितप्रज्ञ", "sanyas": "संन्यास",
    "grihasth": "गृहस्थ", "brahmachari": "ब्रह्मचारी",
    "vanprasth": "वानप्रस्थ", "sanyasi": "संन्यासी",
    "ashram": "आश्रम", "artha": "अर्थ", "purushartha": "पुरुषार्थ",
    "varna": "वर्ण", "samskara": "संस्कार", "sanskara": "संस्कार",
    "upanayan": "उपनयन", "yajnopavit": "यज्ञोपवीत",
    "grihya": "गृह्य", "shrauta": "श्रौत", "smarta": "स्मार्त",
    "agama": "आगम", "nigama": "निगम", "pratishtha": "प्रतिष्ठा",
    "avahan": "आवाहन", "shodash": "षोडश", "upachar": "उपचार",
    "puja": "पूजा", "archana": "अर्चना", "stotra": "स्तोत्र",
    "ashtakam": "अष्टकम", "sahasranam": "सहस्रनाम",
    "chalisa": "चालीसा", "astak": "अष्टक", "stavan": "स्तवन",
    "stuti": "स्तुति", "vandana": "वन्दना", "namavali": "नामावली",
    "kavach": "कवच", "argala": "अर्गला", "kilak": "किलक",
    "samput": "सम्पुट", "nyas": "न्यास", "mudra": "मुद्रा",
    "japa": "जाप", "homa": "होम", "dana": "दान",
    "dakshina": "दक्षिणा", "bhiksha": "भिक्षा", "naivedya": "नैवेद्य",
    "bali": "बलि", "tarpan": "तर्पण", "shraddha": "श्राद्ध",
    "pind": "पिंड", "pret": "प्रेत", "pitru": "पितृ",
    "pashu": "पशु", "pakshi": "पक्षी", "vriksha": "वृक्ष",
    "dhatu": "धातु", "pratyay": "प्रत्यय", "sutra": "सूत्र",
    "vaky": "वाक्य", "shlok": "श्लोक", "pady": "पद्य", "geet": "गीत",
    "doha": "दोहा", "chaupai": "चौपाई", "kavit": "कविता",
    "kavya": "काव्य", "mahakavya": "महाकाव्य", "khandakavya": "खण्डकाव्य",
    "akhyayika": "अख्यायिका", "katha": "कथा", "prabandh": "प्रबन्ध",
    "campu": "चम्पू", "sandesh": "सन्देश", "baramas": "बारमास",
    "harikatha": "हरिकथा", "burrakatha": "बुर्रकथा",
    "nama": "नाम", "ajapa": "अजाप", "ajapajap": "अजापजप",
    "hridaya": "हृदय", "manas": "मनस्", "buddhi": "बुद्धि",
    "chitta": "चित्त", "ahankar": "अहङ्कार", "antahkarana": "अन्तःकरण",
    "sukshma": "सूक्ष्म", "sthula": "स्थूल", "karana": "कारण",
    "karya": "कार्य", "nimitta": "निमित्त", "upaadana": "उपादान",
    "sambandh": "संबंध", "vishay": "विषय", "vishaya": "विषय",
    "alamban": "आलम्बन", "ashray": "आश्रय", "adhisthan": "अधिष्ठान",
    "prabhav": "प्रभाव", "vaibhav": "वैभव", "aishvarya": "ऐश्वर्य",
    "yash": "यश", "kirti": "कीर्ति", "fame": "कीर्ति", "glory": "यश",
    "honor": "सम्मान", "respect": "सम्मान", "dignity": "गरिमा",
    "pride": "गर्व", "ego": "अहङ्कार", "humility": "विनम्रता",
    "modesty": "विनय", "courtesy": "विनय", "politeness": "विनय",
    "gratitude": "कृतज्ञता", "thankfulness": "कृतज्ञता",
    "appreciation": "प्रशंसा", "admiration": "प्रशंसा",
    "love": "प्रेम", "affection": "स्नेह", "fondness": "राग",
    "attachment": "आसक्ति", "desire": "इच्छा", "craving": "तृष्णा",
    "longing": "वासना", "passion": "राग", "anger": "क्रोध",
    "hatred": "द्वेष", "aversion": "द्वेष", "dislike": "अरुचि",
    "disgust": "घृणा", "fear": "भय", "terror": "भीति",
    "anxiety": "चिंता", "worry": "चिंता", "tension": "तनाव",
    "stress": "तनाव", "depression": "विषाद", "sadness": "शोक",
    "grief": "शोक", "sorrow": "वेदना", "pain": "दुःख",
    "suffering": "दुःख", "misery": "दुःख", "trouble": "कष्ट",
    "problem": "समस्या", "difficulty": "कठिनाई", "obstacle": "बाधा",
    "hurdle": "बाधा", "challenge": "चुनौती", "test": "परीक्षा",
    "trial": "परीक्षा", "opportunity": "अवसर", "chance": "मौका",
    "possibility": "संभावना", "hope": "आशा", "expectation": "उम्मीद",
    "belief": "विश्वास", "faith": "विश्वास", "trust": "विश्वास",
    "confidence": "आत्मविश्वास", "courage": "साहस", "bravery": "वीरता",
    "valor": "वीरता", "heroism": "वीरता", "strength": "बल",
    "power": "शक्ति", "energy": "ऊर्जा", "vitality": "जीवनशक्ति",
    "vigor": "ताकत", "enthusiasm": "उत्साह", "zeal": "उत्साह",
    "interest": "रुचि", "curiosity": "जिज्ञासा", "inquisitiveness": "जिज्ञासा",
    "wisdom": "ज्ञान", "knowledge": "ज्ञान", "understanding": "बोध",
    "intelligence": "बुद्धि", "intellect": "बुद्धि", "mind": "मन",
    "consciousness": "चेतना", "awareness": "ज्ञान", "realization": "अनुभव",
    "enlightenment": "ज्ञान", "awakening": "जागरण", "liberation": "मोक्ष",
    "freedom": "स्वतंत्रता", "independence": "स्वतंत्रता",
    "autonomy": "स्वायत्तता", "self": "आत्मा", "soul": "आत्मा",
    "spirit": "आत्मा", "essence": "सार", "core": "मूल",
    "root": "मूल", "base": "आधार", "foundation": "नींव",
    "principle": "सिद्धांत", "rule": "नियम", "law": "विधान",
    "duty": "कर्तव्य", "responsibility": "दायित्व", "obligation": "बाध्यता",
    "right": "अधिकार", "privilege": "विशेषाधिकार",
    "justice": "न्याय", "fairness": "न्याय", "equality": "समानता",
    "equity": "समानता", "balance": "संतुलन", "harmony": "सामंजस्य",
    "peace": "शान्ति", "tranquility": "शांति", "calm": "शांत",
    "shant": "शांत", "shaant": "शांत", "silence": "मौन",
    "quiet": "शांत", "stillness": "स्थिरता", "meditation": "ध्यान",
    "contemplation": "ध्यान", "reflection": "चिंतन", "thought": "विचार",
    "idea": "विचार", "concept": "अवधारणा", "notion": "विचार",
    "perception": "अनुभव", "view": "दृष्टिकोण", "opinion": "मत",
    "conviction": "दृढ़विश्वास", "certainty": "निश्चय", "assurance": "आश्वासन",
    "guarantee": "गारंटी", "promise": "वादा", "commitment": "प्रतिबद्धता",
    "dedication": "समर्पण", "devotion": "भक्ति", "loyalty": "निष्ठा",
    "faithfulness": "निष्ठा", "sincerity": "ईमानदारी", "honesty": "ईमानदारी",
    "truth": "सत्य", "reality": "वास्तविकता", "fact": "तथ्य",
    "actuality": "वास्तविकता", "existence": "अस्तित्व", "being": "अस्तित्व",
    "life": "जीवन", "living": "जीवन", "nature": "प्रकृति",
    "world": "विश्व", "universe": "ब्रह्मांड", "cosmos": "ब्रह्मांड",
    "creation": "सृष्टि", "destruction": "लय", "preservation": "संरक्षण",
    "transformation": "रूपांतरण", "change": "परिवर्तन", "evolution": "विकास",
    "growth": "विकास", "progress": "प्रगति", "development": "विकास",
    "improvement": "सुधार", "advancement": "प्रगति", "achievement": "उपलब्धि",
    "success": "सफलता", "victory": "विजय", "triumph": "विजय",
    "conquest": "विजय", "defeat": "पराजय", "loss": "हानि",
    "failure": "असफलता", "mistake": "गलती", "error": "त्रुटि",
    "fault": "दोष", "blame": "दोष", "accusation": "आरोप",
    "criticism": "आलोचना", "complaint": "शिकायत", "grievance": "शिकायत",
    "issue": "मुद्दा", "matter": "बात", "affair": "बात",
    "subject": "विषय", "topic": "विषय", "theme": "विषय",
    "title": "शीर्षक", "heading": "शीर्षक", "caption": "विवरण",
    "label": "लेबल", "tag": "टैग", "mark": "चिह्न",
    "sign": "चिह्न", "symbol": "प्रतीक", "emblem": "चिह्न",
    "logo": "लोगो", "brand": "ब्रांड", "trademark": "ट्रेडमार्क",
    "copyright": "कॉपीराइट", "patent": "पेटेंट", "license": "लाइसेंस",
    "permission": "अनुमति", "consent": "सहमति", "approval": "मंजूरी",
    "authorization": "प्राधिकरण", "validation": "मान्यता", "confirmation": "पुष्टि",
    "verification": "सत्यापन", "authentication": "प्रमाणीकरण",
    "identification": "पहचान", "recognition": "पहचान", "acknowledgment": "स्वीकृति",
    "acceptance": "स्वीकृति", "endorsement": "प्रवर्तन", "support": "समर्थन",
    "backing": "समर्थन", "sponsorship": "प्रायोजन", "patronage": "प्रायोजन",
    "funding": "वित्तपोषण", "financing": "वित्तपोषण", "investment": "निवेश",
    "capital": "पूंजी", "money": "धन", "wealth": "धन",
    "riches": "धन", "fortune": "भाग्य", "luck": "भाग्य",
    "fate": "भाग्य", "destiny": "भाग्य", "kismet": "भाग्य",
    "providence": "प्रभुकृपा", "grace": "कृपा", "blessing": "आशीर्वाद",
    "boon": "वर", "gift": "उपहार", "present": "उपहार",
    "offering": "अर्पण", "donation": "दान", "charity": "दान",
    "philanthropy": "सेवा", "service": "सेवा", "help": "सहायता",
    "assistance": "सहायता", "aid": "सहायता", "relief": "राहत",
    "rescue": "रक्षा", "protection": "संरक्षण", "defense": "रक्षा",
    "security": "सुरक्षा", "safety": "सुरक्षा", "shelter": "आश्रय",
    "refuge": "आश्रय", "sanctuary": "अभय", "haven": "आश्रय",
    "home": "घर", "house": "घर", "residence": "निवास",
    "dwelling": "निवास", "abode": "निवास", "place": "स्थान",
    "location": "स्थान", "position": "स्थिति", "site": "स्थान",
    "spot": "स्थान", "area": "क्षेत्र", "region": "क्षेत्र",
    "zone": "क्षेत्र", "field": "क्षेत्र", "domain": "क्षेत्र",
    "sphere": "क्षेत्र", "range": "विस्तार", "scope": "दायरा",
    "extent": "सीमा", "limit": "सीमा", "boundary": "सीमा",
    "border": "सीमा", "edge": "किनारा", "margin": "हाशिया",
    "side": "पक्ष", "part": "भाग", "portion": "भाग",
    "section": "खंड", "segment": "खंड", "division": "विभाजन",
    "category": "श्रेणी", "class": "वर्ग", "type": "प्रकार",
    "kind": "प्रकार", "sort": "प्रकार", "variety": "विविधता",
    "form": "रूप", "shape": "आकार", "size": "आकार",
    "dimension": "आयाम", "measure": "माप", "quantity": "मात्रा",
    "amount": "राशि", "number": "संख्या", "count": "गणना", "total": "कुल"
};

function joinSanskrit(text) {
    const vowelMap = { "्अ": "", "्आ": "ा", "्इ": "ि", "्ई": "ी", "्उ": "ु", "्ऊ": "ू", "्ऋ": "ृ", "्ए": "े", "्ऐ": "ै", "्ओ": "ो", "्औ": "ौ" };
    for (const [key, val] of Object.entries(vowelMap)) {
        text = text.split(key).join(val);
    }
    return text;
}

function autoGuna(d) {
    if (d.endsWith("ि") || d.endsWith("ी")) return d.slice(0, -1) + "े";
    if (d.endsWith("ु") || d.endsWith("ू")) return d.slice(0, -1) + "ो";
    if (d.endsWith("ृ")) return d.slice(0, -1) + "र्";
    if (d.endsWith("्")) {
        return d.replace(/ि([क-ह]्)$/, "े$1").replace(/ु([क-ह]्)$/, "ो$1").replace(/ृ([क-ह]्)$/, "र्$1");
    }
    return d;
}

function autoVriddhi(d) {
    if (d.endsWith("ि") || d.endsWith("ी")) return d.slice(0, -1) + "ै";
    if (d.endsWith("ु") || d.endsWith("ू")) return d.slice(0, -1) + "ौ";
    if (d.endsWith("ृ")) return d.slice(0, -1) + "ार्";
    if (d.endsWith("्") && !d.match(/[ािीुूृेैोौ][क-ह]्$/) && !d.match(/[क-ह]्[क-ह]्$/)) {
        return d.replace(/([क-ह])([क-ह]्)$/, "$1ा$2");
    }
    if (d.endsWith("्")) {
        return d.replace(/ि([क-ह]्)$/, "ै$1").replace(/ु([क-ह]्)$/, "ौ$1").replace(/ृ([क-ह]्)$/, "ार्$1");
    }
    return d;
}

function applySandhi(word1, word2) {
    if (!word1) return word2;
    if (!word2) return word1;

    const w1 = word1.slice(0, -1);
    const lastChar = word1.slice(-1);
    const firstChar = word2.charAt(0);
    const w2 = word2.slice(1);

    const isVowel = ["अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ए", "ऐ", "ओ", "औ"].includes(firstChar);
    const isConsonantWithImplicitA = "कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह".includes(lastChar);

    if (isConsonantWithImplicitA) {
        if (firstChar === "अ" || firstChar === "आ") return w1 + lastChar + "ा" + w2;
        if (firstChar === "इ" || firstChar === "ई") return w1 + lastChar + "े" + w2;
        if (firstChar === "उ" || firstChar === "ऊ") return w1 + lastChar + "ो" + w2;
        if (firstChar === "ऋ") return w1 + lastChar + "र्" + w2;
        if (firstChar === "ए" || firstChar === "ऐ") return w1 + lastChar + "ै" + w2;
        if (firstChar === "ओ" || firstChar === "औ") return w1 + lastChar + "ौ" + w2;
    }

    if ((lastChar === "ि" || lastChar === "ी") && isVowel) return w1 + "्" + joinSanskrit("य्" + firstChar) + w2;
    if ((lastChar === "ु" || lastChar === "ू") && isVowel) return w1 + "्" + joinSanskrit("व्" + firstChar) + w2;
    if ((lastChar === "ृ" || lastChar === "ॄ") && isVowel) return w1 + "्" + joinSanskrit("र्" + firstChar) + w2;

    if (lastChar === "े" && isVowel) return w1 + joinSanskrit("य्" + firstChar) + w2;
    if (lastChar === "ै" && isVowel) return w1 + joinSanskrit("ाय्" + firstChar) + w2;
    if (lastChar === "ो" && isVowel) return w1 + joinSanskrit("व्" + firstChar) + w2;
    if (lastChar === "ौ" && isVowel) return w1 + joinSanskrit("ाव्" + firstChar) + w2;

    if (lastChar === "म्" && !isVowel) return w1 + "ं" + firstChar + w2;

    if (lastChar === "श्" && firstChar === "त") return w1 + "ष्ट" + w2;
    if (lastChar === "च्" && firstChar === "त") return w1 + "क्त" + w2;
    if (lastChar === "ज्" && firstChar === "त") return w1 + "क्त" + w2;

    return word1 + word2;
}

// ==================================================
// 2. DATABASE LOADING (Concurrent JSON loading)
// ==================================================
async function loadDatabase() {
    try {
        const timestamp = Date.now();
        const [dhatusRes, sutrasRes, examplesRes, pratyayasRes] = await Promise.allSettled([
            fetch(`dhatus.json?v=${timestamp}`).then((r) => (r.ok ? r.json() : {})),
            fetch(`sutras.json?v=${timestamp}`).then((r) => (r.ok ? r.json() : {})),
            fetch(`examples.json?v=${timestamp}`).then((r) => (r.ok ? r.json() : {})),
            fetch(`pratyayas.json?v=${timestamp}`).then((r) => (r.ok ? r.json() : {}))
        ]);

        const dhatusData = dhatusRes.status === "fulfilled" && dhatusRes.value ? dhatusRes.value : {};
        const sutrasData = sutrasRes.status === "fulfilled" && sutrasRes.value ? sutrasRes.value : {};
        const examplesData = examplesRes.status === "fulfilled" && examplesRes.value ? examplesRes.value : {};
        const pratyayasData = pratyayasRes.status === "fulfilled" && pratyayasRes.value ? pratyayasRes.value : {};

        try { window.sutrasData = sutrasData; } catch (e) {}

        sanskritDatabase = { ...dhatusData, ...sutrasData, ...examplesData };
        pratyayaDB = pratyayasData.pratyayaDB || {};

        try { indexAllForSearch(); } catch (e) {}
        initializeUI();
    } catch (error) {
        console.error(error);
    }
}

function initializeUI() {
    setupAutocomplete("upasarga", "upaSuggestions", "upasargas");
    setupAutocomplete("dhatu", "dhatuSuggestions", "dhatus");
    setupAutocomplete("pratyaya", "pratSuggestions", "pratyayas");

    const dropdownContainer = document.getElementById("sutraDropdown");
    if (dropdownContainer && dropdownContainer.getAttribute("data-render") === "dropdown") {
        dropdownContainer.innerHTML = "";
        const padaConfig = [
            { key: "samjnaSutras", color: "#10b981" }, { key: "pada_1_2", color: "#3b82f6" }, { key: "pada_1_3", color: "#ec4899" }, { key: "pada_1_4", color: "#eab308" },
            { key: "pada_2_1", color: "#b91c1c" }, { key: "pada_2_2", color: "#f97316" }, { key: "pada_2_3", color: "#d946ef" }, { key: "pada_2_4", color: "#06b6d4" },
            { key: "pada_3_1", color: "#8b5cf6" }, { key: "pada_3_2", color: "#14b8a6" }, { key: "pada_3_3", color: "#6366f1" }, { key: "pada_3_4", color: "#dc2626" },
            { key: "pada_4_1", color: "#f472b6" }, { key: "pada_4_2", color: "#9333ea" }, { key: "pada_4_3", color: "#e11d48" }, { key: "pada_4_4", color: "#10b981" },
            { key: "pada_5_1", color: "#4f46e5" }, { key: "pada_5_2", color: "#ea580c" }, { key: "pada_5_3", color: "#14b8a6" }, { key: "pada_5_4", color: "#0ea5e9" },
            { key: "pada_6_1", color: "#78350f" }, { key: "pada_6_2", color: "#475569" }, { key: "pada_6_3", color: "#3b82f6" }, { key: "pada_6_4", color: "#f59e0b" },
            { key: "pada_7_1", color: "#8b5cf6" }, { key: "pada_7_2", color: "#db2777" }, { key: "pada_7_3", color: "#0284c7" }, { key: "pada_7_4", color: "#84cc16" },
            { key: "pada_8_1", color: "#dc2626" }, { key: "pada_8_2", color: "#f97316" }, { key: "pada_8_3", color: "#eab308" }, { key: "pada_8_4", color: "#ec4899" }
        ];
        padaConfig.forEach((config) => {
            if (sanskritDatabase[config.key]) {
                sanskritDatabase[config.key].forEach((s) => {
                    dropdownContainer.insertAdjacentHTML(
                        "beforeend",
                        `<div class="sutra-item" style="border-left: 3px solid ${config.color};"><div class="sutra-header sanskrit-text" onclick="toggleAccordion(event, this)">[${s.id}] ${s.name} <i class="fa-solid fa-chevron-down"></i></div><div class="sutra-desc sanskrit-text"><br>${s.desc}<br><br></div></div>`
                    );
                });
            }
        });
    }
}

// ==================================================
// 3. TRANSLITERATION ENGINE (Roman -> Devanagari)
// ==================================================
function romanToDevanagari(roman) {
    if (!roman) return "";
    const input = roman.toLowerCase().trim();

    const vowelMap = {
        "a": "अ", "aa": "आ", "ā": "आ",
        "i": "इ", "ii": "ई", "ī": "ई", "ee": "ई",
        "u": "उ", "uu": "ऊ", "ū": "ऊ", "oo": "ऊ",
        "e": "ए", "ai": "ऐ", "o": "ओ", "au": "औ",
        "ṛ": "ऋ", "r̥": "ऋ", "ṝ": "ॠ", "r̥̄": "ॠ",
        "ḷ": "ऌ", "l̥": "ऌ", "ḹ": "ॡ", "l̥̄": "ॡ"
    };

    const consonantMap = {
        "k": "क", "kh": "ख", "g": "ग", "gh": "घ", "ṅ": "ङ", "ng": "ङ",
        "c": "च", "ch": "छ", "j": "ज", "jh": "झ", "ñ": "ञ",
        "ṭ": "ट", "ṭh": "ठ", "ḍ": "ड", "ḍh": "ढ", "ṇ": "ण",
        "t": "त", "th": "थ", "d": "द", "dh": "ध", "n": "न",
        "p": "प", "ph": "फ", "b": "ब", "bh": "भ", "m": "म",
        "y": "य", "r": "र", "l": "ल", "v": "व", "w": "व",
        "ś": "श", "sh": "श", "ṣ": "ष", "s": "स", "shh": "ष", "h": "ह",
        "kṣ": "क्ष", "ksh": "क्ष", "x": "क्ष",
        "jñ": "ज्ञ", "gy": "ज्ञ", "jn": "ज्ञ",
        "tr": "त्र", "dr": "द्र", "kr": "क्र", "kl": "क्ल", "gl": "ग्ल"
    };

    const signMap = {
        "a": "", "ā": "ा", "aa": "ा",
        "i": "ि", "ii": "ी", "ee": "ी", "ī": "ी",
        "u": "ु", "uu": "ू", "oo": "ू", "ū": "ू",
        "e": "े", "ai": "ै", "o": "ो", "au": "ौ",
        "ṛ": "ृ", "r̥": "ृ", "ṝ": "ॄ",
        "ḷ": "ॢ", "l̥": "ॢ", "ḹ": "ॣ"
    };

    const standaloneSigns = {
        "ḥ": "ः", "ṃ": "ं", "ṁ": "ं", "~": "ं",
        ".": "।", "'": "ऽ", "`": "ऽ", "//": "॥"
    };

    const allMappings = [];
    for (const k in vowelMap) allMappings.push({ key: k, val: vowelMap[k], type: "vowel" });
    for (const k in consonantMap) allMappings.push({ key: k, val: consonantMap[k], type: "consonant" });
    for (const k in standaloneSigns) allMappings.push({ key: k, val: standaloneSigns[k], type: "sign" });
    allMappings.sort((a, b) => b.key.length - a.key.length);

    let result = "";
    let prevWasConsonant = false;
    let i = 0;

    while (i < input.length) {
        let matched = false;
        for (const m of allMappings) {
            if (input.substr(i, m.key.length) === m.key) {
                if (m.type === "vowel") {
                    if (prevWasConsonant) {
                        const sign = signMap[m.key] || "";
                        if (sign) result += sign;
                    } else {
                        result += m.val;
                    }
                    prevWasConsonant = false;
                } else if (m.type === "consonant") {
                    result += prevWasConsonant ? "्" + m.val : m.val;
                    prevWasConsonant = true;
                } else {
                    result += m.val;
                    prevWasConsonant = false;
                }
                i += m.key.length;
                matched = true;
                break;
            }
        }
        if (!matched) {
            result += input[i];
            i++;
            prevWasConsonant = false;
        }
    }

    return result;
}

function hasDevanagari(text) {
    return /[\u0900-\u097F]/.test(text || "");
}

function escapeRegex(text) {
    return (text || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toDevanagariWithHinglish(input) {
    if (!input) return "";
    const trimmed = input.trim();
    const lower = trimmed.toLowerCase();
    if (hinglishWordMap[lower]) return hinglishWordMap[lower];
    return romanToDevanagari(trimmed);
}

function tokenizeSearchQuery(query) {
    if (!query) return [];
    try {
        return query.match(/[\p{L}\p{N}.]+/gu) || [];
    } catch (e) {
        return query.match(/[A-Za-z0-9.\u0900-\u097F]+/g) || [];
    }
}

function devanagariToRomanAscii(text) {
    if (!text) return "";

    const independentVowels = {
        "अ": "a", "आ": "aa", "इ": "i", "ई": "ii", "उ": "u", "ऊ": "uu",
        "ऋ": "ri", "ॠ": "rii", "ऌ": "li", "ॡ": "lii",
        "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au"
    };

    const consonants = {
        "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ng",
        "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "ny",
        "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n",
        "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
        "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m",
        "य": "y", "र": "r", "ल": "l", "व": "v",
        "श": "sh", "ष": "sh", "स": "s", "ह": "h", "ळ": "l"
    };

    const vowelSigns = {
        "ा": "aa", "ि": "i", "ी": "ii", "ु": "u", "ू": "uu",
        "ृ": "ri", "ॄ": "rii", "ॢ": "li", "ॣ": "lii",
        "े": "e", "ै": "ai", "ो": "o", "ौ": "au"
    };

    const specials = {
        "ं": "n", "ँ": "n", "ः": "h", "ऽ": "", "।": ".", "॥": "||"
    };

    let out = "";
    const chars = Array.from(text);
    for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (independentVowels[ch]) { out += independentVowels[ch]; continue; }
        if (specials[ch] !== undefined) { out += specials[ch]; continue; }

        if (consonants[ch]) {
            out += consonants[ch];
            const next = chars[i + 1];
            if (next === "्") { i += 1; continue; }
            if (next && vowelSigns[next]) { out += vowelSigns[next]; i += 1; continue; }
            out += "a";
            continue;
        }

        if (vowelSigns[ch]) { out += vowelSigns[ch]; continue; }
        out += ch;
    }
    return out;
}

function normalizeRomanForSearch(text) {
    if (!text) return "";
    let s = text.toLowerCase();
    s = s
        .replace(/ā/g, "aa").replace(/ī/g, "ii").replace(/ū/g, "uu")
        .replace(/ṛ|r̥/g, "ri").replace(/ṝ|r̥̄/g, "rii")
        .replace(/ḷ|l̥/g, "li").replace(/ḹ|l̥̄/g, "lii")
        .replace(/ṅ/g, "ng").replace(/ñ/g, "ny")
        .replace(/ṭ/g, "t").replace(/ḍ/g, "d").replace(/ṇ/g, "n")
        .replace(/[śṣ]/g, "sh")
        .replace(/[ṃṁ]/g, "n")
        .replace(/ḥ/g, "h");

    s = s.replace(/w/g, "v").replace(/ph/g, "f").replace(/x/g, "ksh");
    s = s.replace(/aa/g, "a").replace(/ii/g, "i").replace(/uu/g, "u");
    return s.replace(/[^a-z0-9.]+/g, "");
}

function devanagariNasalClustersToAnusvara(text) {
    if (!text) return "";
    return text.replace(/[ङञणनम]\u094d(?=[क-ह])/g, "ं");
}

function devanagariAnusvaraToNasalClusters(text) {
    if (!text) return "";
    let out = text;
    const vargas = {
        "क": "ङ्", "ख": "ङ्", "ग": "ङ्", "घ": "ङ्", "ङ": "ङ्",
        "च": "ञ्", "छ": "ञ्", "ज": "ञ्", "झ": "ञ्", "ञ": "ञ्",
        "ट": "ण्", "ठ": "ण्", "ड": "ण्", "ढ": "ण्", "ण": "ण्",
        "त": "न्", "थ": "न्", "द": "न्", "ध": "न्", "न": "न्",
        "प": "म्", "फ": "म्", "ब": "म्", "भ": "म्", "म": "म्"
    };
    for (const [cons, nasal] of Object.entries(vargas)) {
        out = out.replace(new RegExp("ं(?=" + cons + ")", "g"), nasal);
    }
    return out;
}

function generateRomanVariantsForSearch(tokenLower) {
    if (!tokenLower) return [];
    const base = tokenLower.toLowerCase().trim();
    if (!base) return [];

    const variants = [base];
    if (/^[^aeiou]/.test(base)) {
        const vowelExpansions = [
            { v: "a", vv: "aa" },
            { v: "i", vv: "ii" },
            { v: "u", vv: "uu" }
        ];
        for (const { v, vv } of vowelExpansions) {
            const re = new RegExp(`(^[^aeiou]*?)${v}`);
            if (re.test(base)) {
                const expanded = base.replace(re, `$1${vv}`);
                if (expanded && expanded !== base) variants.push(expanded);
            }
        }
    }
    return [...new Set(variants)];
}

function indexExamplesForSearch() {
    if (!sanskritDatabase.examples || !Array.isArray(sanskritDatabase.examples)) return;
    sanskritDatabase.examples.forEach((item) => {
        if (!item || typeof item.ex !== "string") return;
        if (item._exRoman && item._exRomanNorm) return;
        const roman = devanagariToRomanAscii(item.ex);
        item._exRoman = roman;
        item._exRomanNorm = normalizeRomanForSearch(roman);
    });
}

function indexSutrasForSearch() {
    if (!sanskritDatabase || sanskritDatabase._sutraSearchIndexed) return;

    const sutraArrayKeys = [
        "samjnaSutras", "pada_1_2", "pada_1_3", "pada_1_4", "pada_2_1", "pada_2_2", "pada_2_3", "pada_2_4",
        "pada_3_1", "pada_3_2", "pada_3_3", "pada_3_4", "pada_4_1", "pada_4_2", "pada_4_3", "pada_4_4",
        "pada_5_1", "pada_5_2", "pada_5_3", "pada_5_4", "pada_6_1", "pada_6_2", "pada_6_3", "pada_6_4",
        "pada_7_1", "pada_7_2", "pada_7_3", "pada_7_4", "pada_8_1", "pada_8_2", "pada_8_3", "pada_8_4"
    ];

    const sutraById = Object.create(null);
    const sutraList = [];

    if (Array.isArray(sanskritDatabase.sutras)) {
        sanskritDatabase.sutras.forEach((s) => {
            if (!s) return;
            if (!s._searchRomanNorm) {
                const dev = `${s.name || ""} ${s.desc || ""}`.trim();
                s._searchDev = dev;
                s._searchRomanNorm = normalizeRomanForSearch(devanagariToRomanAscii(dev));
            }
            sutraList.push(s);
        });
    }

    sutraArrayKeys.forEach((key) => {
        const arr = sanskritDatabase[key];
        if (!Array.isArray(arr)) return;
        arr.forEach((s) => {
            if (!s) return;
            if (s.id) sutraById[s.id] = s;
            if (!s._searchRomanNorm) {
                const dev = `${s.id ? `[${s.id}] ` : ""}${s.name || ""} ${s.desc || ""}`.trim();
                s._searchDev = dev;
                s._searchRomanNorm = normalizeRomanForSearch(devanagariToRomanAscii(dev));
            }
            sutraList.push(s);
        });
    });

    sanskritDatabase._sutraById = sutraById;
    sanskritDatabase._sutraList = sutraList;
    sanskritDatabase._sutraSearchIndexed = true;
}

function indexDhatusForSearch() {
    if (!sanskritDatabase || sanskritDatabase._dhatuSearchIndexed) return;
    const list = [];
    if (sanskritDatabase.dhatus) {
        for (const [key, d] of Object.entries(sanskritDatabase.dhatus)) {
            if (!d) continue;
            if (!d._searchRomanNorm) {
                const dev = `${key} ${d.label || ""} ${d.clean || ""}`.trim();
                d._searchDev = dev;
                d._searchRomanNorm = normalizeRomanForSearch(devanagariToRomanAscii(dev));
            }
            list.push({ key, data: d });
        }
    }
    sanskritDatabase._dhatuList = list;
    sanskritDatabase._dhatuSearchIndexed = true;
}

function indexPratyayasForSearch() {
    if (!sanskritDatabase || sanskritDatabase._pratyayaSearchIndexed) return;
    const list = [];
    if (pratyayaDB) {
        for (const [key, p] of Object.entries(pratyayaDB)) {
            if (!p) continue;
            if (!p._searchRomanNorm) {
                const dev = `${key} ${p.real || ""} ${p.type || ""} ${p.lopa || ""}`.trim();
                p._searchDev = dev;
                p._searchRomanNorm = normalizeRomanForSearch(devanagariToRomanAscii(dev));
            }
            list.push({ key, data: p });
        }
    }
    sanskritDatabase._pratyayaList = list;
    sanskritDatabase._pratyayaSearchIndexed = true;
}

function indexUpasargasForSearch() {
    if (!sanskritDatabase || sanskritDatabase._upasargaSearchIndexed) return;
    const list = [];
    if (Array.isArray(sanskritDatabase.upasargas)) {
        sanskritDatabase.upasargas.forEach((u) => {
            if (!u) return;
            if (!u._searchRomanNorm) {
                const dev = `${u.id || ""} ${u.label || ""}`.trim();
                u._searchDev = dev;
                u._searchRomanNorm = normalizeRomanForSearch(devanagariToRomanAscii(dev));
            }
            list.push(u);
        });
    }
    sanskritDatabase._upasargaList = list;
    sanskritDatabase._upasargaSearchIndexed = true;
}

function indexAllForSearch() {
    indexExamplesForSearch();
    indexSutrasForSearch();
    indexDhatusForSearch();
    indexPratyayasForSearch();
    indexUpasargasForSearch();
}

// ==================================================
// 4. DYNAMIC PANINIAN KRIDANTA ENGINE
// ==================================================
function generateKridanta() {
    const upa = toDevanagariWithHinglish(document.getElementById("upasarga").value.trim());
    const dhatuStr = toDevanagariWithHinglish(document.getElementById("dhatu").value.trim());
    const rawPratStr = toDevanagariWithHinglish(document.getElementById("pratyaya").value.trim().replace(/\s+/g, ""));

    if (!dhatuStr || !rawPratStr) {
        alert("कृपया कम से कम एक धातु और प्रत्यय टाइप करें!");
        return;
    }

    const steps = [];
    let baseForm = "";
    let finalForm = "";

    steps.push(`<b>शुरुआत:</b> ${upa ? upa + " + " : ""}${dhatuStr} + ${rawPratStr}`);

    let pratStr = rawPratStr;
    if (pratStr === "क्त्वा" && upa !== "") {
        steps.push(`उपसर्ग होने के कारण 'समासेऽनञ्पूर्वे क्त्वो ल्यप्' (7.1.37) से 'क्त्वा' को 'ल्यप्' आदेश हुआ।`);
        pratStr = "ल्यप्";
    }

    let dhatuData = sanskritDatabase.dhatus ? sanskritDatabase.dhatus[dhatuStr] : null;
    let activeDhatu = dhatuStr;

    if (!dhatuData) {
        steps.push(`<i>(नोट: धातु कस्टम है, सिस्टम सामान्य उपधा नियमों से काम कर रहा है)</i>`);
        dhatuData = { isSet: true, guna: autoGuna(dhatuStr), vriddhi: autoVriddhi(dhatuStr), clean: dhatuStr };
    } else {
        activeDhatu = dhatuData.clean;
        if (dhatuData.anubandha && dhatuData.anubandha !== "none") {
            steps.push(`<b>इत्-संज्ञा व लोप:</b> 'आदिर्ञिटुडवः/हलन्त्यम्' आदि से <b>${dhatuData.anubandha}</b> का लोप हुआ। शेष धातु: <b>${activeDhatu}</b>`);
        }
    }

    let pratData = pratyayaDB[pratStr];
    if (!pratData) {
        steps.push(`<i>(नोट: प्रत्यय डेटाबेस में नहीं है, सिस्टम सामान्य रूप से जोड़ रहा है)</i>`);
        pratData = { real: pratStr, type: "akit", lopa: "अज्ञात" };
    } else {
        steps.push(`<b>इत्-लोप:</b> ${pratData.lopa}। शेष बचा: <b>${pratData.real}</b>`);
    }

    let activePratyaya = pratData.real;

    if (pratData.type === "kit" || pratData.type === "ngit" || pratData.type === "git") {
        steps.push(`<b>गुण/वृद्धि निषेध:</b> प्रत्यय कित्/ङित्/गित् है, अतः 'क्ङिति च (1.1.5)' से गुण/वृद्धि निषिद्ध।`);
    } else if (pratData.type === "nnit" || pratData.type === "nit") {
        activeDhatu = dhatuData.vriddhi;
        steps.push(`<b>वृद्धि:</b> प्रत्यय ञित्/णित् होने से वृद्धि -> <b>${activeDhatu}</b>`);
    } else {
        activeDhatu = dhatuData.guna;
        steps.push(`<b>गुण:</b> 'सार्वधातुकार्धधातुकयोः' से धातु को गुण हुआ -> <b>${activeDhatu}</b>`);
    }

    if (pratData.kutva || pratData.type === "ghit") {
        if (activeDhatu.endsWith("च्") || activeDhatu.endsWith("ज्")) {
            activeDhatu = activeDhatu.replace(/च्$/, "क्").replace(/ज्$/, "ग्");
            steps.push(`<b>कुत्व:</b> 'चजोः कु घिण्ण्यतोः' से 'च्/ज्' के स्थान पर 'क्/ग्' हुआ -> <b>${activeDhatu}</b>`);
        }
    }

    if (pratData.type === "dit") {
        activeDhatu = activeDhatu.replace(/[अाइईउऊऋएऐओऔ][क-ह]्?$/, "");
        steps.push(`<b>टि-लोप:</b> डित् प्रत्यय परे होने से 'टेः' (6.4.143) से अन्त्य भाग का लोप -> <b>${activeDhatu}</b>`);
    }

    if (pratStr === "ल्यप्") {
        const shortVowels = ["अ", "इ", "उ", "ऋ", "ि", "ु", "ृ"];
        if (shortVowels.includes(activeDhatu.slice(-1))) {
            activePratyaya = "त्य";
            steps.push(`<b>तुक् आगम:</b> धातु ह्रस्वान्त है, अतः 'ह्रस्वस्य पिति कृति तुक्' से 'त्' जुड़ा।`);
        }
    }

    if ((activeDhatu.endsWith("म्") || activeDhatu.endsWith("न्")) && (pratData.type === "kit" || pratData.type === "ngit")) {
        activeDhatu = activeDhatu.slice(0, -1);
        steps.push(`<b>अनुनासिक लोप:</b> 'अनुदात्तोपदेश...' (6.4.37) से म्/न् का लोप हुआ -> <b>${activeDhatu}</b>`);
    }

    const isValadi = !["अ", "आ", "इ", "ई", "उ", "ऊ", "ए", "ऐ", "ओ", "औ", "य"].includes(activePratyaya.charAt(0));
    let itAgama = false;
    if (dhatuData.isSet && isValadi && pratStr !== "ल्यप्") {
        itAgama = true;
        steps.push(`<b>इट्-आगम:</b> धातु 'सेट्' है और प्रत्यय वलादि है, अतः 'आर्धधातुकस्येड् वलादेः' (7.2.35) से 'इ' का आगम हुआ।`);
    }

    baseForm = itAgama ? applySandhi(activeDhatu, "इ" + activePratyaya) : applySandhi(activeDhatu, activePratyaya);

    if (baseForm.includes("म्त") || baseForm.includes("म्त्व")) {
        baseForm = baseForm.replace("म्त", "न्त").replace("म्त्व", "न्त्व");
        steps.push(`<b>परसवर्ण:</b> 'अनुस्वारस्य ययि परसवर्णः' से 'म्' को 'न्' हुआ।`);
    }

    const joinedForm = joinSanskrit(baseForm);
    if (baseForm !== joinedForm) {
        steps.push(`<b>वर्ण संयोजन:</b> स्वर और व्यंजन मिलकर पूर्ण पद बने -> <b>${joinedForm}</b>`);
        baseForm = joinedForm;
    }

    if (pratData.gender === "m") {
        baseForm = baseForm + "ः";
        steps.push(`<b>सुप्-विभक्ति:</b> पुँल्लिङ्ग प्रथमा एकवचन 'सु' का विसर्ग (ः) हुआ -> <b>${baseForm}</b>`);
    } else if (pratData.gender === "n") {
        baseForm = baseForm + "म्";
        steps.push(`<b>सुप्-विभक्ति:</b> नपुंसकलिङ्ग में 'सु' को 'अम्' हुआ -> <b>${baseForm}</b>`);
    } else if (pratData.gender === "f") {
        baseForm = baseForm + "ः";
        steps.push(`<b>सुप्-विभक्ति:</b> स्त्रीलिङ्ग प्रथमा एकवचन 'सु' का विसर्ग (ः) हुआ -> <b>${baseForm}</b>`);
    }

    if (upa !== "") {
        const uBase = upa === "आङ्" ? "आ" : upa;
        steps.push(`<b>उपसर्ग योग:</b> '${uBase}' का '${baseForm}' के साथ योग।`);
        finalForm = joinSanskrit(applySandhi(uBase, baseForm));
        if (finalForm !== uBase + baseForm) steps.push(`<b>सन्धि:</b> पाणिनीय सन्धि नियमों से शब्द बना -> <b>${finalForm}</b>`);
    } else {
        finalForm = baseForm;
    }

    steps.push(`<b>सिद्ध रूप:</b> <span style="color:#ec4899; font-size:1.2em;">${finalForm}</span>`);

    const finalOutEl = document.getElementById("finalOutput");
    const stepsEl = document.getElementById("prakriyaSteps");
    const resSec = document.getElementById("resultSection");
    const prakBox = document.getElementById("prakriyaBox");

    if (finalOutEl) finalOutEl.innerText = finalForm;
    if (stepsEl) {
        stepsEl.innerHTML = steps
            .map(
                (s, index) =>
                    `<li class="step-item"><div style="background:#3b82f6; color:white; width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; font-weight:bold; font-size:14px;">${index + 1}</div> <div>${s}</div></li>`
            )
            .join("");
    }
    if (resSec) {
        resSec.classList.add("active");
        resSec.style.display = "block";
        setTimeout(() => resSec.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
    }
    if (prakBox) prakBox.classList.remove("show");
}

// ==================================================
// 5. UI HELPERS, THEME, LANGUAGE & SUGGESTIONS
// ==================================================
function togglePrakriya() {
    const box = document.getElementById("prakriyaBox");
    if (!box) return;
    box.classList.toggle("show");
    box.classList.toggle("visible");
}

function toggleMobileMenu() {
    const nav = document.getElementById("nav-menu");
    const icon = document.getElementById("menu-icon");
    if (!nav) return;
    nav.classList.toggle("active");
    if (nav.classList.contains("active")) {
        if (icon && icon.classList) icon.classList.replace("fa-bars", "fa-xmark");
        document.body.style.overflow = "hidden";
    } else {
        if (icon && icon.classList) icon.classList.replace("fa-xmark", "fa-bars");
        document.body.style.overflow = "";
    }
}

function closeMobileMenu() {
    const dd = document.getElementById("miniMenuDropdown");
    const btn = document.getElementById("miniMenuBtn");
    if (dd) {
        dd.classList.remove("show");
        dd.style.display = "";
        dd.setAttribute("aria-hidden", "true");
    }
    if (btn) btn.setAttribute("aria-expanded", "false");
}

function toggleSutraDropdown(event) {
    if (event) event.stopPropagation();
    const dd = document.getElementById("sutraDropdown");
    if (dd) dd.classList.toggle("show");
}

function toggleAccordion(event, element) {
    if (event) event.stopPropagation();
    if (element && element.parentElement) element.parentElement.classList.toggle("active");
}

window.onclick = function (event) {
    if (!event.target.closest(".nav-dropdown")) {
        document.querySelectorAll(".dropdown-content.show").forEach((el) => el.classList.remove("show"));
    }
};

function toggleMiniMenu(event) {
    if (event) {
        if (typeof event.stopPropagation === "function") event.stopPropagation();
        if (typeof event.preventDefault === "function") event.preventDefault();
    }
    const btn = document.getElementById("miniMenuBtn");
    const dd = document.getElementById("miniMenuDropdown");
    if (!dd) return;
    const isShown = dd.classList.contains("show") || dd.style.display === "block";
    if (isShown) {
        dd.classList.remove("show");
        dd.style.display = "";
        dd.setAttribute("aria-hidden", "true");
        if (btn) btn.setAttribute("aria-expanded", "false");
    } else {
        dd.classList.add("show");
        dd.style.display = "";
        dd.setAttribute("aria-hidden", "false");
        if (btn) btn.setAttribute("aria-expanded", "true");
    }
}

document.addEventListener("click", function (e) {
    const dd = document.getElementById("miniMenuDropdown");
    const btn = document.getElementById("miniMenuBtn");
    if (!dd || !btn) return;
    if (!e.target.closest(".mini-menu") && !e.target.closest(".menu-mini-btn")) {
        closeMobileMenu();
    }
});

function toggleDark() {
    const willDark = !document.body.classList.contains("dark");
    document.body.classList.toggle("dark", willDark);
    const icon = document.getElementById("theme-icon") || document.getElementById("theme-icon-mini");
    if (icon && icon.classList) {
        icon.classList.replace(willDark ? "fa-moon" : "fa-sun", willDark ? "fa-sun" : "fa-moon");
    }
    closeMobileMenu();
    try { localStorage.setItem("siteDark", willDark ? "1" : "0"); } catch (e) {}
}

function applySavedTheme() {
    const saved = localStorage.getItem("siteDark");
    const shouldDark = saved === "1";
    document.body.classList.toggle("dark", shouldDark);
    const icons = [document.getElementById("theme-icon"), document.getElementById("theme-icon-mini")];
    icons.forEach((icon) => {
        if (!icon || !icon.classList) return;
        if (shouldDark) {
            icon.classList.remove("fa-moon");
            icon.classList.add("fa-sun");
        } else {
            icon.classList.remove("fa-sun");
            icon.classList.add("fa-moon");
        }
    });
}

let activeSuggestionIndex = -1;
let currentSuggestionType = "";
let currentSuggestions = [];

function setupSuggestionListeners() {
    const inputs = [
        { id: "upasarga", type: "upasarga", dropdownId: "upaSuggestions" },
        { id: "dhatu", type: "dhatu", dropdownId: "dhatuSuggestions" },
        { id: "pratyaya", type: "pratyaya", dropdownId: "pratSuggestions" }
    ];

    inputs.forEach(({ id, type, dropdownId }) => {
        const input = document.getElementById(id);
        if (!input) return;
        input.addEventListener("input", () => handleInput(input, type, dropdownId));
        input.addEventListener("focus", () => handleInput(input, type, dropdownId));
        input.addEventListener("click", () => handleInput(input, type, dropdownId));
        input.addEventListener("keydown", (e) => handleKeydown(e, type, dropdownId));
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".input-group") && !e.target.closest('input[type="text"]') && !e.target.closest(".suggestion-dropdown")) {
            closeAllSuggestions();
        }
    });
}

function detectInputTypeFromId(id) {
    if (!id) return null;
    const lid = id.toLowerCase();
    if (lid.includes("upa") || lid.includes("upasarga")) return "upasarga";
    if (lid.includes("dhatu")) return "dhatu";
    if (lid.includes("prat") || lid.includes("pratyaya") || lid.includes("pratipad")) return "pratyaya";
    if (lid.includes("lakar") || lid.includes("lakaras") || lid.includes("lakara")) return "lakar";
    return null;
}

function ensureSuggestionDropdownForInput(input, type) {
    if (!input || !type) return null;
    const parent = input.closest(".input-group") || input.parentElement;
    try {
        const cs = window.getComputedStyle(parent);
        if (cs && cs.position === "static") parent.style.position = "relative";
    } catch (e) {}
    const dropdownId = `${input.id || input.name}Suggestions`;
    if (!document.getElementById(dropdownId)) {
        const dd = document.createElement("div");
        dd.className = "suggestion-dropdown";
        dd.id = dropdownId;
        if (input.nextElementSibling) input.parentElement.insertBefore(dd, input.nextElementSibling);
        else parent.appendChild(dd);
    }
    return dropdownId;
}

const COMMON_LAKARAS = [
    { id: "लट्", label: "वर्तमान काल" },
    { id: "लङ्", label: "भूतकाल (अनद्यतन)" },
    { id: "लिट्", label: "परोक्ष भूतकाल" },
    { id: "लुट्", label: "अनद्यतन भविष्यत्" },
    { id: "लृट्", label: "साधारण भविष्यत्" },
    { id: "लोट्", label: "आज्ञार्थक" },
    { id: "विधिलिङ्", label: "संभावना/इच्छा" },
    { id: "आशीर्लिङ्", label: "आशीर्वाद" }
];

function wireAllPageInputsForSuggestions() {
    if ((window.location.pathname || "").toLowerCase().includes("examples")) return;

    const allInputs = Array.from(document.querySelectorAll('input[type="text"], input[type="search"]'));
    allInputs.forEach((input) => {
        if (!input.id) return;
        const type = detectInputTypeFromId(input.id);
        if (!type) return;
        const dropdownId = ensureSuggestionDropdownForInput(input, type);
        if (input.__suggestionsWired) return;

        input.addEventListener("input", () => {
            if (type === "lakar") {
                const q = input.value.trim();
                const dropdown = document.getElementById(dropdownId);
                if (!dropdown) return;
                if (!q) {
                    const items = COMMON_LAKARAS.map((it) => ({ key: it.id, label: it.label }));
                    currentSuggestions = items;
                    currentSuggestionType = type;
                    activeSuggestionIndex = -1;
                    renderSuggestions(items, dropdown, dropdownId);
                } else {
                    const filtered = COMMON_LAKARAS
                        .filter((l) => l.id.includes(q) || (l.label || "").toLowerCase().includes(q.toLowerCase()))
                        .map((l) => ({ key: l.id, label: l.label }));
                    renderSuggestions(filtered, document.getElementById(dropdownId), dropdownId);
                }
                return;
            }
            handleInput(input, type, dropdownId);
        });

        input.addEventListener("focus", () => {
            if (type === "lakar") {
                const dropdown = document.getElementById(dropdownId);
                currentSuggestions = COMMON_LAKARAS.map((l) => ({ key: l.id, label: l.label }));
                currentSuggestionType = type;
                activeSuggestionIndex = -1;
                renderSuggestions(currentSuggestions, dropdown, dropdownId);
                return;
            }
            handleInput(input, type, dropdownId);
        });

        input.addEventListener("keydown", (e) => handleKeydown(e, type, dropdownId));
        input.addEventListener("click", () => handleInput(input, type, dropdownId));
        input.__suggestionsWired = true;
    });
}

function handleInput(input, type, dropdownId) {
    const query = input.value.trim();
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;

    if (query.length === 0) {
        const resultsDiv = document.getElementById("searchResults");
        if (resultsDiv) resultsDiv.innerHTML = "";

        if (!sanskritDatabase) {
            dropdown.innerHTML = '<div class="no-suggestions">डेटाबेस लोड हो रहा है...</div>';
            dropdown.classList.add("show");
            return;
        }

        let suggestions = [];
        if (type === "upasarga") {
            suggestions = Array.isArray(sanskritDatabase.upasargas)
                ? sanskritDatabase.upasargas.slice(0, 50)
                : (suggestionData.upasargas || []).slice(0, 50);
        } else if (type === "dhatu") {
            suggestions = Object.entries(sanskritDatabase.dhatus || {})
                .slice(0, 50)
                .map(([key, d]) => ({ ...d, key, label: d.label || "" }));
        } else if (type === "pratyaya") {
            suggestions = Object.entries(pratyayaDB || {})
                .slice(0, 50)
                .map(([key, p]) => ({ ...p, key, real: p.real || "", type: p.type || "", lopa: p.lopa || "" }));
        }

        currentSuggestions = suggestions;
        currentSuggestionType = type;
        activeSuggestionIndex = -1;
        renderSuggestions(suggestions, dropdown, dropdownId);
        return;
    }

    if (!sanskritDatabase) {
        dropdown.innerHTML = '<div class="no-suggestions">डेटाबेस लोड हो रहा है...</div>';
        dropdown.classList.add("show");
        return;
    }

    const suggestions = getSuggestions(query, type);
    currentSuggestions = suggestions;
    currentSuggestionType = type;
    activeSuggestionIndex = -1;
    renderSuggestions(suggestions, dropdown, dropdownId);
}

function getSuggestions(query, type) {
    const lowerQuery = query.toLowerCase();
    const isDevanagari = hasDevanagari(query);
    const maxResults = 50;
    let results = [];

    let devanagariQuery = query;
    if (!isDevanagari) {
        devanagariQuery = hinglishWordMap[lowerQuery] || romanToDevanagari(query);
    }

    if (type === "upasarga") {
        results = (sanskritDatabase.upasargas || [])
            .filter((u) => {
                if (!u || !u.id) return false;
                const label = (u.label || "").toLowerCase();
                const id = (u.id || "").toLowerCase();
                const romanId = devanagariToRomanAscii(u.id).toLowerCase();
                const romanLabel = devanagariToRomanAscii(u.label || "").toLowerCase();
                return (
                    label.includes(lowerQuery) ||
                    id.includes(lowerQuery) ||
                    romanId.includes(lowerQuery) ||
                    romanLabel.includes(lowerQuery) ||
                    u.id.includes(devanagariQuery) ||
                    (u.label && u.label.includes(devanagariQuery))
                );
            })
            .slice(0, maxResults);
    } else if (type === "dhatu") {
        results = Object.entries(sanskritDatabase.dhatus || {})
            .filter(([key, d]) => {
                if (!d) return false;
                const label = (d.label || "").toLowerCase();
                const clean = (d.clean || "").toLowerCase();
                const romanKey = devanagariToRomanAscii(key).toLowerCase();
                const romanLabel = devanagariToRomanAscii(d.label || "").toLowerCase();
                return (
                    key.toLowerCase().includes(lowerQuery) ||
                    label.includes(lowerQuery) ||
                    clean.includes(lowerQuery) ||
                    romanKey.includes(lowerQuery) ||
                    romanLabel.includes(lowerQuery) ||
                    key.includes(devanagariQuery)
                );
            })
            .slice(0, maxResults)
            .map(([key, d]) => ({ ...d, key, label: d.label }));
    } else if (type === "pratyaya") {
        results = Object.entries(pratyayaDB || {})
            .filter(([key, p]) => {
                if (!p) return false;
                const romanKey = devanagariToRomanAscii(key).toLowerCase();
                const meaning = `${p.real || ""} ${p.type || ""}`.toLowerCase();
                return (
                    key.toLowerCase().includes(lowerQuery) ||
                    romanKey.includes(lowerQuery) ||
                    meaning.includes(lowerQuery) ||
                    key.includes(devanagariQuery)
                );
            })
            .slice(0, maxResults)
            .map(([key, p]) => ({ ...p, key }));
    }

    return results;
}

function renderSuggestions(suggestions, dropdown, dropdownId) {
    if (!dropdown) return;
    if (!suggestions || suggestions.length === 0) {
        dropdown.innerHTML = '<div class="no-suggestions">कोई परिणाम नहीं मिला</div>';
        dropdown.classList.add("show");
        return;
    }

    const html = suggestions
        .map((item, index) => {
            let text = "";
            let label = "";
            let hinglish = "";

            if (item.key && item.label) {
                text = item.key;
                label = item.label;
                hinglish = devanagariToRomanAscii(item.key);
            } else if (item.id) {
                text = item.id;
                label = item.label || "";
                hinglish = devanagariToRomanAscii(item.id);
            } else if (item.key) {
                text = item.key;
                label = `${item.real || ""} ${item.type || ""} ${item.lopa || ""}`.trim();
                hinglish = devanagariToRomanAscii(item.key);
            }

            return `
            <div class="suggestion-item" data-value="${text}" data-index="${index}" onclick="selectSuggestion('${dropdownId}', '${String(text).replace(/'/g, "\\'")}')">
                <div class="suggestion-main">
                    <div class="suggestion-devanagari sanskrit-text">${text}</div>
                    <div class="suggestion-details">
                        <div class="suggestion-hinglish">${hinglish}</div>
                        <div class="suggestion-meaning">${label}</div>
                    </div>
                </div>
            </div>`;
        })
        .join("");

    dropdown.innerHTML =
        html +
        `<div class="suggestion-kbd-hint">
            <span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span>
            <span><kbd>Enter</kbd> Select</span>
            <span><kbd>Esc</kbd> Close</span>
        </div>`;
    dropdown.classList.add("show");
}

function selectSuggestion(id, value) {
    const inputMap = {
        upaSuggestions: "upasarga",
        dhatuSuggestions: "dhatu",
        pratSuggestions: "pratyaya",
        upasarga: "upasarga",
        dhatu: "dhatu",
        pratyaya: "pratyaya"
    };
    const inputId = inputMap[id] || (id.endsWith("Suggestions") ? id.replace("Suggestions", "") : id);
    const input = document.getElementById(inputId);
    if (input) {
        input.value = value;
        input.focus();
        input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    document.querySelectorAll(".suggestion-dropdown, .dropdown").forEach((el) => el.classList.remove("show", "open"));
}

function handleKeydown(e, type, dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown || !dropdown.classList.contains("show")) return;

    const items = dropdown.querySelectorAll(".suggestion-item");
    if (!items.length) return;

    if (e.key === "ArrowDown") {
        e.preventDefault();
        activeSuggestionIndex = Math.min(activeSuggestionIndex + 1, items.length - 1);
        updateActiveItem(items);
    } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeSuggestionIndex = Math.max(activeSuggestionIndex - 1, 0);
        updateActiveItem(items);
    } else if (e.key === "Enter") {
        e.preventDefault();
        if (activeSuggestionIndex >= 0 && activeSuggestionIndex < items.length) {
            selectSuggestion(dropdownId, items[activeSuggestionIndex].getAttribute("data-value"));
        }
    } else if (e.key === "Escape") {
        closeAllSuggestions();
    }
}

function updateActiveItem(items) {
    items.forEach((item, index) => {
        item.classList.toggle("active", index === activeSuggestionIndex);
    });
}

function closeAllSuggestions() {
    document.querySelectorAll(".suggestion-dropdown").forEach((d) => d.classList.remove("show"));
    activeSuggestionIndex = -1;
}

function initSuggestionSystem() {
    if (document.getElementById("upasarga") || document.getElementById("dhatu") || document.getElementById("pratyaya")) {
        setupSuggestionListeners();
    }
    try { wireAllPageInputsForSuggestions(); } catch (e) {}
}

// ==================================================
// 6. TRANSLATIONS & SHARED FRAGMENTS
// ==================================================
const TRANSLATIONS = {
    en: {
        brand: "|| नमामि संस्कृत-मातरम् ||",
        home: "Home",
        search_examples: "Search Examples",
        builder: "Builder",
        sutra: "Sutras",
        dark_mode: "Dark Mode",
        label_upa: "Upasarga",
        label_dhatu: "Dhatu (Root)",
        label_prat: "Pratyaya",
        placeholder_upa: "Select or type...",
        placeholder_dhatu: "e.g. kṛ, paṭh, likh...",
        placeholder_prat: "e.g. tavya, ktva...",
        generate_word: "Generate Word!",
        hero_title: "Word Formation Process!",
        hero_subtitle: "Pure derivation using Ashtadhyayi rules (1.1.1 - 1.1.75)!",
        hero_tagline: "|| नमामि संस्कृत-मातरम् ||",
        hero_search_placeholder: "Search Shikshapatri...",
        hero_search_subtext: "Search by dhatu, pratyaya or sutra no. (e.g. 1.1.1)",
        section_granthas: "|| Granthas ||",
        book_examples: "|| Examples ||",
        book_kridanta: "|| Kridanta ||",
        book_tinnanta: "|| Tinnanta ||",
        book_taddhitanta: "|| Taddhitanta ||",
        book_subanta: "|| Subanta ||",
        book_sutras: "|| Sutras ||",
        book_dhatus: "|| Dhatus ||",
        book_shabda: "|| Shabda Rupa ||",
        book_dhatu_rupa: "|| Dhatu Rupa ||",
        book_qna: "|| Q&A AI ||",
        book_learn: "|| Learn Sanskrit ||",
        result_hint: "How was this formed? (Tap to see process)",
        prakriya_title: "Paninian Derivation Process:",
        search_title: "Search Examples",
        search_placeholder: "Search by dhatu, pratyaya, rule no. or type in Roman",
        footer_title: "Paninian Grammar Engine v2.0",
        footer_desc: "This engine creates derived words based on Ashtadhyayi sutras.",
        footer_copyright: "© 2026 Created by sk",
        about: "About Us",
        about_hero_title: "॥ About Us ॥"
    },
    hi: {
        brand: "॥ नमामि संस्कृत-मातरम् ॥",
        home: "होम",
        search_examples: "उदाहरण खोजें",
        builder: "शब्द निर्माण",
        sutra: "व्याकरण सूत्र",
        dark_mode: "डार्क मोड",
        label_upa: "उपसर्ग",
        label_dhatu: "धातु (मूल)",
        label_prat: "प्रत्यय",
        placeholder_upa: "चुनें या टाइप करें...",
        placeholder_dhatu: "उदा. कृ, पठ्, लिख्...",
        placeholder_prat: "उदा. तव्यत्, क्त्वा...",
        generate_word: "शब्द बनाओ!",
        hero_title: "शब्द निर्माण की प्रक्रिया!",
        hero_subtitle: "अष्टाध्यायी के नियमों (१.१.१ - १.१.७५) के साथ शुद्ध रूप सिद्धि!",
        hero_tagline: "॥ नमामि संस्कृत-मातरम् ॥",
        hero_search_placeholder: "शब्द खोजें...",
        hero_search_subtext: "धातु, प्रत्यय या सूत्र संख्या से खोजें (उदा: 1.1.1)",
        section_granthas: "॥ ग्रन्थाः ॥",
        book_examples: "॥ उदाहरणम् ॥",
        book_kridanta: "॥ कृदन्तम् ॥",
        book_tinnanta: "॥ तिङन्तम् ॥",
        book_taddhitanta: "॥ तद्धितान्तम् ॥",
        book_subanta: "॥ सुबन्तम् ॥",
        book_sutras: "॥ सूत्राणि ॥",
        book_dhatus: "॥ धातवः ॥",
        book_shabda: "॥ शब्दरूपाणि ॥",
        book_dhatu_rupa: "॥ धातुरूपाणि ॥",
        book_qna: "॥ प्रश्नोत्तरी AI ॥",
        book_learn: "॥ संस्कृत-शिक्षा ॥",
        result_hint: "यह कैसे बना? (प्रक्रिया देखने के लिए टैप करें)",
        prakriya_title: "पाणिनीय सिद्धि प्रक्रिया:",
        search_title: "उदाहरण खोजें",
        search_placeholder: "धातु, प्रत्यय या सूत्र संख्या से खोजें (उदा: 1.1.1)",
        footer_title: "पाणिनीय व्याकरण यन्त्र v2.0",
        footer_desc: "यह यन्त्र अष्टाध्यायी के सूत्रों के आधार पर कृदन्त शब्दों की रचना करता है।",
        footer_copyright: "© 2026 sk द्वारा निर्मित",
        about: "हमारे बारे में",
        about_hero_title: "॥ हमारे बारे में ॥"
    },
    sa: {
        brand: "॥ नमामि संस्कृत-मातरम् ॥",
        home: "गृहम्",
        search_examples: "उदाहरणान्वेषणम्",
        builder: "निर्माणकार्यम्",
        sutra: "सूत्राणि",
        dark_mode: "निशाकरः",
        label_upa: "उपसर्गः",
        label_dhatu: "धातु (मूलम्)",
        label_prat: "प्रत्ययः",
        placeholder_upa: "विन्यस्य वा टाइप करें...",
        placeholder_dhatu: "उदा. कृ, पठ्, लिख्...",
        placeholder_prat: "उदा. तव्यत्, क्त्वा...",
        generate_word: "पदम् निर्माय!",
        hero_title: "पदनिर्माणप्रक्रिया!",
        hero_subtitle: "अष्टाध्यायी-सूत्रैः (१.१.१ - १.१.७५) शुद्धरूपसिद्धिः!",
        hero_tagline: "॥ नमामि संस्कृत-मातरम् ॥",
        hero_search_placeholder: "शब्दम् अन्वेषय...",
        hero_search_subtext: "धातु, प्रत्यय वा सूत्रसङ्ख्यायाः अन्वेषणम् (उदा: 1.1.1)",
        section_granthas: "॥ ग्रन्थाः ॥",
        book_examples: "॥ उदाहरणम् ॥",
        book_kridanta: "॥ कृदन्तम् ॥",
        book_tinnanta: "॥ तिङन्तम् ॥",
        book_taddhitanta: "॥ तद्धितान्तम् ॥",
        book_subanta: "॥ सुबन्तम् ॥",
        book_sutras: "॥ सूत्राणि ॥",
        book_dhatus: "॥ धातवः ॥",
        book_shabda: "॥ शब्दरूपाणि ॥",
        book_dhatu_rupa: "॥ धातुरूपाणि ॥",
        book_qna: "॥ प्रश्नोत्तरी AI ॥",
        book_learn: "॥ संस्कृत-शिक्षा ॥",
        result_hint: "कथं निर्मितम्? (प्रक्रियां द्रष्टुं टैप करें)",
        prakriya_title: "पाणिनीय सिद्धिप्रक्रिया:",
        search_title: "उदाहरणान्वेषणम्",
        search_placeholder: "धातु, प्रत्यय वा सूत्रसङ्ख्यायाः अन्वेषणम् (उदा: 1.1.1)",
        footer_title: "पाणिनीय व्याकरणयन्त्रम् v2.0",
        footer_desc: "अष्टाध्यायी-सूत्रैः कृदन्तपदानि निर्मिति भवति।",
        footer_copyright: "© 2026 sk द्वारा निर्मितम्",
        about: "अस्माकं विषयः",
        about_hero_title: "॥ अस्माकं विषयः ॥"
    }
};

function setLang(lang) {
    try { localStorage.setItem("siteLang", lang); } catch (e) {}
    applyTranslationsExtended(lang);
    document.querySelectorAll(".lang-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });
}

function applyTranslations(lang) {
    const map = TRANSLATIONS[lang] || TRANSLATIONS.hi;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (map[key]) el.innerText = map[key];
    });
    document.querySelectorAll(".lang-btn").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-lang") === lang);
    });
}

function applyTranslationsExtended(lang) {
    applyTranslations(lang);
    const map = TRANSLATIONS[lang] || TRANSLATIONS.hi;
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (map[key]) el.setAttribute("placeholder", map[key]);
    });
}

function openSearchModal() {
    const modal = document.getElementById("searchModal");
    if (modal) {
        modal.style.display = "block";
        const inp = document.getElementById("searchInput");
        if (inp) inp.focus();
    } else {
        window.location.href = "search.html";
    }
}

function closeSearchModal() {
    const modal = document.getElementById("searchModal");
    if (modal) {
        modal.style.display = "none";
        const inp = document.getElementById("searchInput");
        const res = document.getElementById("searchResults");
        if (inp) inp.value = "";
        if (res) res.innerHTML = "";
    }
}

window.addEventListener("click", function (event) {
    const modal = document.getElementById("searchModal");
    if (modal && event.target === modal) closeSearchModal();
});

async function loadSharedHeaderFooter() {
    try {
        const [headerRes, footerRes] = await Promise.all([fetch("header.html"), fetch("footer.html")]);
        if (headerRes && headerRes.ok) {
            const headerHtml = await headerRes.text();
            document.getElementById("site-header")?.insertAdjacentHTML("afterbegin", headerHtml);
            const miniHeader = document.querySelector(".mini-header");
            if (miniHeader) miniHeader.style.display = "flex";
        }
        if (footerRes && footerRes.ok) {
            const footerHtml = await footerRes.text();
            document.getElementById("site-footer")?.insertAdjacentHTML("afterbegin", footerHtml);
        }
    } catch (e) {
        console.warn("Could not load shared header/footer", e);
    }
}

function ensureScrollEnabled() {
    try {
        if (document.body.style.overflow === "hidden") document.body.style.overflow = "";
        const nav = document.getElementById("nav-menu");
        const icon = document.getElementById("menu-icon");
        if (nav && nav.classList.contains("active")) {
            nav.classList.remove("active");
            if (icon && icon.classList) icon.classList.replace("fa-xmark", "fa-bars");
        }
    } catch (e) {}
}

window.addEventListener("load", ensureScrollEnabled);
window.addEventListener("resize", () => {
    if (window.innerWidth > 768) ensureScrollEnabled();
});

document.addEventListener("DOMContentLoaded", async function () {
    await loadSharedHeaderFooter();
    try { applySavedTheme(); } catch (e) {}
    await loadDatabase();
    initSuggestionSystem();

    const saved = localStorage.getItem("siteLang") || "hi";
    applyTranslationsExtended(saved);

    if (window.location.pathname.endsWith("search.html")) {
        const urlParams = new URLSearchParams(window.location.search);
        const query = urlParams.get("q");
        const searchInput = document.getElementById("searchInput");
        if (query && searchInput) {
            searchInput.value = query;
            performSearch();
        }
        if (searchInput) searchInput.focus();
    }

    try {
        const isHome =
            window.location.pathname.endsWith("index.html") ||
            window.location.pathname.endsWith("/") ||
            window.location.pathname === "";
        document.querySelectorAll(".main-nav-container").forEach((el) => {
            el.style.display = isHome ? "" : "none";
        });
    } catch (e) {}
});

function getSutraDetails(sutraId) {
    try { indexSutrasForSearch(); } catch (e) {}
    if (sanskritDatabase && sanskritDatabase._sutraById && sanskritDatabase._sutraById[sutraId]) {
        return sanskritDatabase._sutraById[sutraId];
    }
    return { name: "अज्ञात सूत्र", desc: "विवरण उपलब्ध नहीं" };
}

function performSearch() {
    const inputEl = document.getElementById("searchInput");
    const resultsDiv = document.getElementById("searchResults");
    if (!inputEl || !resultsDiv) return;

    const query = inputEl.value.trim();
    if (query.length === 0) {
        resultsDiv.innerHTML = "";
        return;
    }
    if (!sanskritDatabase) {
        resultsDiv.innerHTML = `<p style="color:red; text-align:center;">डेटाबेस लोड हो रहा है...</p>`;
        return;
    }

    indexAllForSearch();
    const tokens = tokenizeSearchQuery(query);
    const tokenList = tokens.length ? tokens : [query];

    function buildTokenMatcher(token) {
        const t = (token || "").trim();
        if (!t) return null;
        if (/^[0-9.]+$/.test(t) && /\d/.test(t)) return { type: "sutra", raw: t };

        const devForms = [];
        const romanForms = [];

        if (hasDevanagari(t)) {
            devForms.push(t);
            const v1 = devanagariAnusvaraToNasalClusters(t);
            const v2 = devanagariNasalClustersToAnusvara(t);
            if (v1 !== t) devForms.push(v1);
            if (v2 !== t) devForms.push(v2);
        } else {
            const tl = t.toLowerCase();
            const devSet = new Set();
            const hing = hinglishWordMap[tl];
            if (hing) {
                devSet.add(hing);
                devSet.add(devanagariNasalClustersToAnusvara(hing));
            }
            for (const rv of generateRomanVariantsForSearch(tl)) {
                const dev = romanToDevanagari(rv);
                if (dev) {
                    devSet.add(dev);
                    devSet.add(devanagariNasalClustersToAnusvara(dev));
                }
                const romanNorm = normalizeRomanForSearch(rv);
                if (romanNorm && romanNorm.length >= 2) romanForms.push(romanNorm);
            }
            devForms.push(...devSet);
        }

        return {
            type: "text",
            raw: t,
            devForms: [...new Set(devForms.filter(Boolean))],
            romanForms: [...new Set(romanForms.filter(Boolean))],
            highlightForms: [...new Set(devForms.filter((v) => v.length >= 1))]
        };
    }

    const matchers = tokenList.map(buildTokenMatcher).filter(Boolean);
    const highlightForms = [...new Set(matchers.flatMap((m) => m.highlightForms || []))].sort((a, b) => b.length - a.length);

    function highlightText(text) {
        let out = text || "";
        for (const qf of highlightForms) {
            if (!qf) continue;
            out = out.replace(new RegExp(escapeRegex(qf), "g"), `<span class="match-highlight">$&</span>`);
        }
        return out;
    }

    function calculateRelevance(itemText, mList) {
        if (!itemText || !mList.length) return 0;
        const text = itemText.toLowerCase();
        let totalScore = 0;

        for (const m of mList) {
            let tokenScore = 0;
            const raw = m.raw.toLowerCase();
            if (text === raw) tokenScore = 100;
            else if (text.startsWith(raw)) tokenScore = 80;
            else if (text.includes(raw)) tokenScore = 40;

            for (const dev of m.devForms) {
                if (text === dev) tokenScore = Math.max(tokenScore, 95);
                else if (text.startsWith(dev)) tokenScore = Math.max(tokenScore, 75);
                else if (text.includes(dev)) tokenScore = Math.max(tokenScore, 35);
            }
            totalScore += tokenScore;
        }
        return totalScore / mList.length;
    }

    const MAX_PER_SECTION = 15;
    const RELEVANCE_THRESHOLD = 30;

    const matchedExamples = (sanskritDatabase.examples || [])
        .map((item) => ({ ...item, _score: calculateRelevance(`${item.ex} ${item.sutra}`, matchers) }))
        .filter((item) => item._score >= RELEVANCE_THRESHOLD)
        .sort((a, b) => b._score - a._score)
        .slice(0, MAX_PER_SECTION);

    const matchedSutras = (sanskritDatabase._sutraList || [])
        .map((s) => ({ ...s, _score: calculateRelevance(`${s.id} ${s.name} ${s.desc}`, matchers) }))
        .filter((s) => s._score >= RELEVANCE_THRESHOLD)
        .sort((a, b) => b._score - a._score)
        .slice(0, MAX_PER_SECTION);

    const matchedDhatus = (sanskritDatabase._dhatuList || [])
        .map(({ key, data }) => ({ key, data, _score: calculateRelevance(`${key} ${data.label} ${data.clean}`, matchers) }))
        .filter((d) => d._score >= RELEVANCE_THRESHOLD)
        .sort((a, b) => b._score - a._score)
        .slice(0, MAX_PER_SECTION);

    const matchedPratyayas = (sanskritDatabase._pratyayaList || [])
        .map(({ key, data }) => {
            const desc = `${data.real || ""} ${data.type || ""} ${data.lopa || ""}`;
            return { key, data, _score: calculateRelevance(`${key} ${desc}`, matchers) };
        })
        .filter((p) => p._score >= RELEVANCE_THRESHOLD)
        .sort((a, b) => b._score - a._score)
        .slice(0, MAX_PER_SECTION);

    const matchedUpasargas = (sanskritDatabase._upasargaList || [])
        .map((u) => ({ ...u, _score: calculateRelevance(`${u.id} ${u.label}`, matchers) }))
        .filter((u) => u._score >= RELEVANCE_THRESHOLD)
        .sort((a, b) => b._score - a._score)
        .slice(0, MAX_PER_SECTION);

    if (
        !matchedExamples.length &&
        !matchedSutras.length &&
        !matchedDhatus.length &&
        !matchedPratyayas.length &&
        !matchedUpasargas.length
    ) {
        resultsDiv.innerHTML = `<p style="color:#701c1c; text-align:center; margin-top:20px; font-weight:700;">कोई सटीक परिणाम नहीं मिला।</p>`;
        return;
    }

    const sectionHeader = (title, count) => `<div class="search-section-header">${title} <span>(${count})</span></div>`;
    let htmlOutput = "";

    if (matchedExamples.length) {
        htmlOutput += sectionHeader('<i class="fa-solid fa-wand-magic-sparkles"></i> Examples', matchedExamples.length);
        matchedExamples.forEach((match) => {
            const sutraInfo = getSutraDetails(match.sutra);
            htmlOutput += `
                <div class="result-card">
                    <div class="ex-text sanskrit-text">${highlightText(match.ex)}</div>
                    <div class="su-text sanskrit-text">
                        <i class="fa-solid fa-scroll"></i>
                        <span><b>सूत्र:</b> [${match.sutra}] ${highlightText(sutraInfo.name || "")}</span>
                    </div>
                    <div class="desc-text sanskrit-text">${highlightText(sutraInfo.desc || "")}</div>
                </div>`;
        });
    }

    if (matchedSutras.length) {
        htmlOutput += sectionHeader('<i class="fa-solid fa-book-open"></i> Sutras', matchedSutras.length);
        matchedSutras.forEach((s) => {
            const title = `${s.id ? `[${s.id}] ` : ""}${s.name || ""}`.trim();
            htmlOutput += `
                <div class="result-card">
                    <div class="ex-text sanskrit-text">${highlightText(title)}</div>
                    <div class="desc-text sanskrit-text">${highlightText(s.desc || "")}</div>
                </div>`;
        });
    }

    if (matchedDhatus.length) {
        htmlOutput += sectionHeader('<i class="fa-solid fa-seedling"></i> Dhatus', matchedDhatus.length);
        matchedDhatus.forEach(({ key, data }) => {
            htmlOutput += `
                <div class="result-card">
                    <div class="ex-text sanskrit-text">${highlightText(key)}</div>
                    <div class="desc-text sanskrit-text">${highlightText((data && data.label) || "")}</div>
                </div>`;
        });
    }

    if (matchedPratyayas.length) {
        htmlOutput += sectionHeader('<i class="fa-solid fa-puzzle-piece"></i> Pratyayas', matchedPratyayas.length);
        matchedPratyayas.forEach(({ key, data }) => {
            const descParts = [];
            if (data?.real) descParts.push(`real: ${data.real}`);
            if (data?.type) descParts.push(`type: ${data.type}`);
            if (data?.lopa) descParts.push(`it-lopa: ${data.lopa}`);
            htmlOutput += `
                <div class="result-card">
                    <div class="ex-text sanskrit-text">${highlightText(key)}</div>
                    <div class="desc-text sanskrit-text">${highlightText(descParts.join(" | "))}</div>
                </div>`;
        });
    }

    if (matchedUpasargas.length) {
        htmlOutput += sectionHeader('<i class="fa-solid fa-plus-minus"></i> Upasargas', matchedUpasargas.length);
        matchedUpasargas.forEach((u) => {
            htmlOutput += `
                <div class="result-card">
                    <div class="ex-text sanskrit-text">${highlightText(u.id || "")}</div>
                    <div class="desc-text sanskrit-text">${highlightText(u.label || "")}</div>
                </div>`;
        });
    }

    resultsDiv.innerHTML = htmlOutput;
}

// ==================================================
// 7. CHAT BOX, EMAILJS & SECONDARY PAGE HELPERS
// ==================================================
function toggleChatBox() {
    const chatBox = document.getElementById("chatBox");
    if (chatBox) {
        chatBox.classList.toggle("show");
        if (chatBox.classList.contains("show")) {
            const nameInp = document.getElementById("userName");
            if (nameInp) nameInp.focus();
        }
    }
}

async function handleContactSubmit(event) {
    event.preventDefault();
    const btn = document.getElementById("submitBtn");
    const status = document.getElementById("formStatus");
    const form = event.target;

    if (btn) {
        btn.disabled = true;
        btn.innerText = "Sending...";
    }
    if (status) {
        status.innerText = "";
        status.className = "form-status";
    }

    try {
        if (window.emailjs) {
            await emailjs.sendForm("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", form, "YOUR_PUBLIC_KEY");
            if (status) {
                status.innerText = "Message sent successfully!";
                status.classList.add("success");
            }
            form.reset();
            setTimeout(() => toggleChatBox(), 2000);
        } else if (status) {
            status.innerText = "Email service not ready. Try again later.";
            status.classList.add("error");
        }
    } catch (error) {
        console.error("FAILED...", error);
        if (status) {
            status.innerText = "Failed to send message. Please try again.";
            status.classList.add("error");
        }
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerText = "Send";
        }
    }
}

(function () {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js";
    script.async = true;
    document.head.appendChild(script);
})();

window.toggleChatBox = toggleChatBox;
window.handleContactSubmit = handleContactSubmit;

window.addEventListener("click", (e) => {
    const chatBox = document.getElementById("chatBox");
    const chatToggle = document.getElementById("chatToggle");
    if (chatBox && chatBox.classList.contains("show")) {
        if (!chatBox.contains(e.target) && (!chatToggle || !chatToggle.contains(e.target))) {
            chatBox.classList.remove("show");
        }
    }
});

function makeSubanta() {
    const prat = document.getElementById("subanta_pratipadika")?.value.trim() || "";
    const upa = document.getElementById("subanta_upa")?.value.trim() || "";
    const pratya = document.getElementById("subanta_pratyaya")?.value.trim() || "";
    const outEl = document.getElementById("finalOutput");
    const stepsEl = document.getElementById("prakriyaSteps");
    if (!outEl) return alert("Result area not found");
    outEl.textContent = `${upa ? upa + "-" : ""}${prat}${pratya ? "-" + pratya : ""}`;
    if (stepsEl) {
        stepsEl.innerHTML = "";
        [
            `प्रातिपादिक: ${prat || "(निरूपित नहीं)"}`,
            `उपसर्ग (यदि): ${upa || "नहीं"}`,
            `प्रत्यय: ${pratya || "(निरूपित नहीं)"}`,
            `निष्कर्ष: प्रारम्भिक रूप प्रदर्शित किया गया`
        ].forEach((txt) => {
            const li = document.createElement("li");
            li.textContent = txt;
            stepsEl.appendChild(li);
        });
    }
}

function makeTaddhit() {
    const prat = document.getElementById("taddhit_pratipadika")?.value.trim() || "";
    const upa = document.getElementById("taddhit_upa")?.value.trim() || "";
    const pratya = document.getElementById("taddhit_pratyaya")?.value.trim() || "";
    const outEl = document.getElementById("finalOutput");
    const stepsEl = document.getElementById("prakriyaSteps");
    if (!outEl) return alert("Result area not found");
    outEl.textContent = `${prat}${pratya ? "-" + pratya : ""}${upa ? "-" + upa : ""}`;
    if (stepsEl) {
        stepsEl.innerHTML = "";
        [
            `प्रातिपादिक: ${prat || "(निरूपित नहीं)"}`,
            `तद्धित प्रत्यय: ${pratya || "नहीं"}`,
            `उपसर्ग (यदि): ${upa || "नहीं"}`,
            `निष्कर्ष: प्रारम्भिक तद्धित रूप प्रदर्शित किया गया`
        ].forEach((txt) => {
            const li = document.createElement("li");
            li.textContent = txt;
            stepsEl.appendChild(li);
        });
    }
}

function makeTinnanta() {
    const upa = document.getElementById("tinnanta_upa")?.value.trim() || "";
    const dhatu = document.getElementById("tinnanta_dhatu")?.value.trim() || "";
    const lakar = document.getElementById("tinnanta_lakar")?.value.trim() || "";
    const pratya = document.getElementById("tinnanta_pratyaya")?.value.trim() || "";
    const outEl = document.getElementById("finalOutput");
    const stepsEl = document.getElementById("prakriyaSteps");
    if (!outEl) return alert("Result area not found");
    outEl.textContent = `${upa ? upa + "-" : ""}${dhatu}${lakar ? "-" + lakar : ""}${pratya ? "-" + pratya : ""}`;
    if (stepsEl) {
        stepsEl.innerHTML = "";
        [
            `उपसर्ग: ${upa || "नहीं"}`,
            `धातु: ${dhatu || "(निरूपित नहीं)"}`,
            `लकार: ${lakar || "(निरूपित नहीं)"}`,
            `प्रत्यय: ${pratya || "(निरूपित नहीं)"}`
        ].forEach((txt) => {
            const li = document.createElement("li");
            li.textContent = txt;
            stepsEl.appendChild(li);
        });
    }
}

const declensionTemplates = {
    "अकारान्त": [
        ["रामः", "रामौ", "रामाः"],
        ["रामम्", "रामौ", "रामान्"],
        ["रामेण", "रामाभ्याम्", "रामैः"],
        ["रामाय", "रामाभ्याम्", "रामेभ्यः"],
        ["रामात्", "रामाभ्याम्", "रामेभ्यः"],
        ["रामस्य", "रामयोः", "रामाणाम्"],
        ["रामे", "रामयोः", "रामेषु"],
        ["हे राम", "हे रामौ", "हे रामाः"]
    ],
    "इकारान्त": [
        ["कविः", "कवी", "कवयः"],
        ["कविम्", "कवी", "कवीन्"],
        ["कविना", "कविभ्याम्", "कविभिः"],
        ["कवये", "कविभ्याम्", "कविभ्यः"],
        ["कवेः", "कविभ्याम्", "कविभ्यः"],
        ["कवेः", "कव्योः", "कवीनाम्"],
        ["कवौ", "कव्योः", "कविषु"],
        ["हे कवे", "हे कवी", "हे कवयः"]
    ],
    "उकारान्त": [
        ["भानुः", "भानू", "भानवः"],
        ["भानुम्", "भानू", "भानून्"],
        ["भानुना", "भानुभ्याम्", "भानुभिः"],
        ["भानवे", "भानुभ्याम्", "भानुभ्यः"],
        ["भानोः", "भानुभ्याम्", "भानुभ्यः"],
        ["भानोः", "भान्वोः", "भानूनाम्"],
        ["भानौ", "भान्वोः", "भानुषु"],
        ["हे भानो", "हे भानू", "हे भानवः"]
    ]
};

function renderDeclensionFor(endingType) {
    const tableRoot = document.getElementById("declensionArea");
    if (!tableRoot) return;
    const rows = ["प्रथमा", "द्वितीया", "तृतीया", "चतुर्थी", "पञ्चमी", "षष्ठी", "सप्तमी", "सम्बोधनम्"];
    const cols = ["एकवचनम्", "द्विवचनम्", "बहुवचनम्"];
    const examples = declensionTemplates[endingType] || Array(8).fill(["—", "—", "—"]);

    let html = '<div class="declension-card" style="margin-top:12px;padding:12px;border-radius:8px;border:1px solid var(--border-light);background:var(--card-light);">';
    html += '<table style="width:100%;border-collapse:collapse;">';
    html += "<thead><tr><th>विभक्तिः</th>" + cols.map((c) => `<th style="padding:8px;border-bottom:1px solid var(--border-light);text-align:left;">${c}</th>`).join("") + "</tr></thead><tbody>";
    for (let r = 0; r < 8; r++) {
        const exRow = examples[r] || ["—", "—", "—"];
        html += `<tr><td style="padding:8px;border-bottom:1px solid var(--border-light);font-weight:700">${rows[r]}</td>`;
        for (let c = 0; c < 3; c++) {
            html += `<td style="padding:8px;border-bottom:1px solid var(--border-light);">${exRow[c] || "—"}</td>`;
        }
        html += "</tr>";
    }
    html += "</tbody></table></div>";
    tableRoot.innerHTML = html;
}

function renderPrakriyaSteps(steps) {
    const el = document.getElementById("prakriyaSteps");
    if (!el) return;
    el.innerHTML = "";
    (steps || []).forEach((s) => {
        const li = document.createElement("li");
        li.textContent = s;
        el.appendChild(li);
    });
    const box = document.getElementById("prakriyaBox");
    if (box) box.style.display = "block";
}
(function sgSyncCorePatch() {
    window.setLang = function (lang) {
        const validLang = ["hi", "en", "sa"].includes(lang) ? lang : "hi";
        window.siteLang = validLang;
        try {
            localStorage.setItem("siteLang", validLang);
        } catch (e) {}

        const dict = (typeof TRANSLATIONS !== "undefined" && (TRANSLATIONS[validLang] || TRANSLATIONS.hi)) || {};
        document.querySelectorAll("[data-i18n]").forEach((el) => {
            const key = el.getAttribute("data-i18n");
            if (key && dict[key] !== undefined) {
                el.textContent = dict[key];
            }
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
            const key = el.getAttribute("data-i18n-placeholder");
            if (key && dict[key] !== undefined) {
                el.setAttribute("placeholder", dict[key]);
            }
        });

        document.querySelectorAll(".lang-btn").forEach((btn) => {
            const isMatch = btn.getAttribute("data-lang") === validLang;
            btn.classList.toggle("active", isMatch);
            btn.classList.toggle("is-active-lang", isMatch);
        });
    };

    window.applyTranslations = function (lang) {
        window.setLang(lang);
    };

    window.applyTranslationsExtended = function (lang) {
        let saved = lang;
        if (!saved) {
            try { saved = localStorage.getItem("siteLang"); } catch (e) {}
        }
        window.setLang(saved || "hi");
    };

    function extractAllSutrasFromDb() {
        if (typeof sanskritDatabase === "undefined" || !sanskritDatabase) return [];
        const out = [];
        if (Array.isArray(sanskritDatabase.samjnaSutras)) out.push(...sanskritDatabase.samjnaSutras);
        if (Array.isArray(sanskritDatabase.sutras)) out.push(...sanskritDatabase.sutras);
        Object.keys(sanskritDatabase).forEach((k) => {
            if (k.startsWith("pada_") && Array.isArray(sanskritDatabase[k])) {
                out.push(...sanskritDatabase[k]);
            }
        });
        return out;
    }

    const origIndexSutras = window.indexSutrasForSearch;
    window.indexSutrasForSearch = function () {
        if (typeof origIndexSutras === "function") {
            try { origIndexSutras(); } catch (e) {}
        }
        if (typeof sanskritDatabase !== "undefined" && sanskritDatabase) {
            const list = extractAllSutrasFromDb();
            const byId = Object.create(null);
            list.forEach((s) => {
                if (s && s.id) byId[String(s.id).trim()] = s;
            });
            sanskritDatabase._sutraList = list;
            sanskritDatabase._sutraById = byId;
            sanskritDatabase._sutraSearchIndexed = true;
        }
    };

    document.addEventListener("DOMContentLoaded", () => {
        let saved = "hi";
        try { saved = localStorage.getItem("siteLang") || "hi"; } catch (e) {}
        setTimeout(() => window.setLang(saved), 120);
    });
})();
(function sgForceLanguageSwitchFix() {
    const FALLBACK_I18N = {
        hi: {
            brand: "होम",
            home: "होम",
            about: "हमारे बारे में",
            hero_title: "शब्द निर्माण की प्रक्रिया!",
            hero_subtitle: "अष्टाध्यायी के नियमों (१.१.१ - १.१.७५) के साथ शुद्ध रूप सिद्धि।",
            label_upa: "उपसर्ग",
            label_dhatu: "धातु (मूल)",
            label_prat: "प्रत्यय",
            placeholder_upa: "चुनें या टाइप करें...",
            placeholder_dhatu: "उदा. कृ, पठ्, लिख्...",
            placeholder_prat: "उदा. तव्यत्, क्त्वा...",
            generate_word: "शब्द बनाओ!",
            result_hint: "यह कैसे बना? (प्रक्रिया देखने के लिए टैप करें)",
            prakriya_title: "पाणिनीय सिद्धि प्रक्रिया:",
            search_title: "उदाहरण खोजें",
            search_placeholder: "धातु, प्रत्यय या सूत्र संख्या से खोजें (उदा: 1.1.1)",
            sutras_title: "सूत्राणि",
            sutras_heading: "सूत्राणि",
            sutras_intro: "सूत्र समूह चुनें और अष्टाध्यायी के सूत्र देखें।"
        },
        en: {
            brand: "Home",
            home: "Home",
            about: "About Us",
            hero_title: "Word Derivation Engine!",
            hero_subtitle: "Accurate stem & form derivation following Ashtadhyayi rules (1.1.1 - 1.1.75).",
            label_upa: "Upasarga (Prefix)",
            label_dhatu: "Dhatu (Root)",
            label_prat: "Pratyaya (Suffix)",
            placeholder_upa: "Select or type...",
            placeholder_dhatu: "e.g. कृ, पठ्, लिख्...",
            placeholder_prat: "e.g. तव्यत्, क्त्वा...",
            generate_word: "Generate Word!",
            result_hint: "How was this formed? (Tap to view derivation steps)",
            prakriya_title: "Paninian Derivation Steps:",
            search_title: "Search Examples",
            search_placeholder: "Search by dhatu, pratyaya, or sutra number (e.g. 1.1.1)",
            sutras_title: "Sutras",
            sutras_heading: "Sutras",
            sutras_intro: "Select a sutra group to view the sutras from the dataset."
        },
        sa: {
            brand: "गृहम्",
            home: "गृहम्",
            about: "अस्माकम् परिचयः",
            hero_title: "शब्दनिर्माणप्रक्रिया!",
            hero_subtitle: "अष्टाध्यायी-नियमानुसारं (१.१.१ - १.१.७५) शुद्धरूपसिद्धिः।",
            label_upa: "उपसर्गः",
            label_dhatu: "धातुः (मूलम्)",
            label_prat: "प्रत्ययः",
            placeholder_upa: "चिनुत अथवा लिखत...",
            placeholder_dhatu: "यथा कृ, पठ्, लिख्...",
            placeholder_prat: "यथा तव्यत्, क्त्वा...",
            generate_word: "शब्दं रचयतु!",
            result_hint: "एतत् कथं निष्पन्नम्? (प्रक्रियाद्रष्टुं स्पृशतु)",
            prakriya_title: "पाणिनीय-सिद्धि-प्रक्रिया:",
            search_title: "उदाहरणानि अन्विष्यन्ताम्",
            search_placeholder: "धातुना, प्रत्ययेन सूत्रसङ्ख्या वा अन्विष्यताम् (यथा 1.1.1)",
            sutras_title: "सूत्राणि",
            sutras_heading: "सूत्राणि",
            sutras_intro: "सूत्रवर्गं चिनुत, अष्टाध्यायी-सूत्राणि च पश्यत।"
        }
    };

    function getMergedDict(lang) {
        const safeLang = ["hi", "en", "sa"].includes(lang) ? lang : "hi";
        const baseFallback = FALLBACK_I18N[safeLang] || FALLBACK_I18N.hi;
        const globalMap =
            typeof TRANSLATIONS !== "undefined" && TRANSLATIONS
                ? TRANSLATIONS[safeLang] || TRANSLATIONS.hi || {}
                : {};
        return { ...baseFallback, ...globalMap };
    }

    function applyLanguageNow(lang) {
        const safeLang = ["hi", "en", "sa"].includes(lang) ? lang : "hi";
        window.siteLang = safeLang;
        try {
            localStorage.setItem("siteLang", safeLang);
        } catch (e) {}

        document.documentElement.setAttribute("lang", safeLang);
        const dict = getMergedDict(safeLang);
        let updatedCount = 0;

        document.querySelectorAll("[data-i18n]").forEach((el) => {
            const key = (el.getAttribute("data-i18n") || "").trim();
            if (!key || dict[key] === undefined) return;

            const icon = el.querySelector("i, svg");
            if (icon && el.children.length === 1 && el.childNodes.length > 1) {
                // आइकन सुरक्षित रखते हुए केवल टेक्स्ट नोड अपडेट करें
                const textNode = Array.from(el.childNodes).find((n) => n.nodeType === Node.TEXT_NODE);
                if (textNode) {
                    textNode.textContent = " " + dict[key];
                } else {
                    el.appendChild(document.createTextNode(" " + dict[key]));
                }
            } else {
                el.textContent = dict[key];
            }
            updatedCount++;
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
            const key = (el.getAttribute("data-i18n-placeholder") || "").trim();
            if (key && dict[key] !== undefined) {
                el.setAttribute("placeholder", dict[key]);
                updatedCount++;
            }
        });

        document.querySelectorAll(".lang-btn").forEach((btn) => {
            const btnLang = btn.getAttribute("data-lang");
            const active = btnLang === safeLang;
            btn.classList.toggle("active", active);
            btn.classList.toggle("is-active-lang", active);
            btn.setAttribute("aria-pressed", active ? "true" : "false");
        });

        console.log(`[i18n] Applied "${safeLang}" to ${updatedCount} elements.`);
    }

    window.setLang = applyLanguageNow;
    window.applyTranslations = applyLanguageNow;
    window.applyTranslationsExtended = function (lang) {
        let saved = lang;
        if (!saved) {
            try {
                saved = localStorage.getItem("siteLang");
            } catch (e) {}
        }
        applyLanguageNow(saved || "hi");
    };

    // Event delegation: किसी भी .lang-btn क्लिक को सीधे पकड़ता है (भले ही हेडर बाद में लोड हो)
    document.addEventListener("click", (ev) => {
        const btn = ev.target.closest(".lang-btn");
        if (!btn) return;
        const lang = btn.getAttribute("data-lang");
        if (lang) {
            applyLanguageNow(lang);
        }
    });

    // `#site-header` में हेडर आने पर सहेजी गई भाषा अपने-आप लागू करें
    const headerHost = document.getElementById("site-header");
    if (headerHost && typeof MutationObserver !== "undefined") {
        const obs = new MutationObserver(() => {
            let saved = "hi";
            try {
                saved = localStorage.getItem("siteLang") || "hi";
            } catch (e) {}
            applyLanguageNow(saved);
        });
        obs.observe(headerHost, { childList: true, subtree: true });
    }

    document.addEventListener("DOMContentLoaded", () => {
        let saved = "hi";
        try {
            saved = localStorage.getItem("siteLang") || "hi";
        } catch (e) {}
        applyLanguageNow(saved);
        setTimeout(() => applyLanguageNow(saved), 250);
    });
})();
