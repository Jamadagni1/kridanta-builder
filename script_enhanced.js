// ==================================================
// ENHANCED SUGGESTION SYSTEM FOR HINGLISH AUTOCOMPLETE
// ==================================================

function escapeHtmlAttr(val) {
    return String(val ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function escapeJsLiteral(val) {
    return String(val ?? "")
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, "&quot;");
}

function getRomanAsciiSafe(text) {
    if (!text) return "";
    if (typeof devanagariToRomanAscii === "function") {
        return devanagariToRomanAscii(text);
    }
    return "";
}

/**
 * Calculate Levenshtein distance for fuzzy matching (1D row-optimized)
 */
function levenshteinDistance(a, b) {
    const s1 = String(a || "");
    const s2 = String(b || "");
    if (s1.length === 0) return s2.length;
    if (s2.length === 0) return s1.length;

    let prev = new Array(s1.length + 1);
    for (let j = 0; j <= s1.length; j++) {
        prev[j] = j;
    }

    for (let i = 1; i <= s2.length; i++) {
        const curr = [i];
        const ch2 = s2.charAt(i - 1);
        for (let j = 1; j <= s1.length; j++) {
            const cost = ch2 === s1.charAt(j - 1) ? 0 : 1;
            curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
        }
        prev = curr;
    }

    return prev[s1.length];
}

/**
 * Generate phonetic variants for Hinglish and Devanagari typing variations
 */
function generatePhoneticVariants(query) {
    const raw = String(query || "").trim();
    if (!raw) return [];

    const variants = [raw];

    if (typeof hasDevanagari === "function" && hasDevanagari(raw)) {
        if (typeof devanagariAnusvaraToNasalClusters === "function") {
            const v1 = devanagariAnusvaraToNasalClusters(raw);
            if (v1 && v1 !== raw) variants.push(v1);
        }
        if (typeof devanagariNasalClustersToAnusvara === "function") {
            const v2 = devanagariNasalClustersToAnusvara(raw);
            if (v2 && v2 !== raw) variants.push(v2);
        }
        return [...new Set(variants)];
    }

    const lower = raw.toLowerCase();
    variants.push(lower);

    if (typeof hinglishWordMap !== "undefined" && hinglishWordMap) {
        if (hinglishWordMap[lower]) {
            variants.push(hinglishWordMap[lower]);
        }
        lower.split(/\s+/).forEach((tok) => {
            if (hinglishWordMap[tok]) variants.push(hinglishWordMap[tok]);
        });
    }

    const replacements = [
        ["sh", "s"], ["sh", "shh"], ["ch", "c"], ["ch", "chh"],
        ["th", "t"], ["th", "d"], ["dh", "d"],
        ["ph", "f"], ["ph", "p"], ["gh", "g"],
        ["kh", "k"], ["bh", "b"],
        ["j", "z"], ["j", "jh"], ["v", "w"], ["v", "b"],
        ["r", "ri"], ["r", "ree"], ["l", "le"], ["l", "li"],
        ["y", "yi"], ["y", "ye"], ["t", "th"], ["d", "dh"],
        ["n", "n'"], ["n", "n."], ["m", "m'"], ["m", "m."],
        ["aa", "a"], ["aa", "ah"], ["ii", "i"], ["ii", "ee"],
        ["uu", "u"], ["uu", "oo"], ["ai", "ei"], ["ai", "ay"],
        ["au", "ou"], ["au", "ow"], ["ri", "ree"], ["ri", "rhi"],
        ["e", "eh"], ["e", "ay"], ["o", "oh"], ["o", "oa"]
    ];

    for (const [orig, repl] of replacements) {
        if (lower.includes(orig)) {
            variants.push(lower.replace(orig, repl));
        }
        if (lower.includes(repl) && orig !== repl) {
            variants.push(lower.replace(repl, orig));
        }
    }

    if (lower.length > 2 && /^[a-z]+$/.test(lower)) {
        variants.push(lower + "a", lower + "e", lower + "i", lower + "ee", lower + "u", lower + "oo");
    }

    return [...new Set(variants)].filter((v) => v && v.length > 0);
}

/**
 * Find the best fuzzy match position and score
 */
function fuzzyMatchScore(text, query) {
    if (!text || !query) return { score: 0, index: -1, matched: false };

    const textStr = String(text);
    const textLower = textStr.toLowerCase();
    const queryLower = String(query).toLowerCase().trim();
    if (!queryLower) return { score: 0, index: -1, matched: false };

    if (textLower.includes(queryLower)) {
        return {
            score: 100,
            index: textLower.indexOf(queryLower),
            matched: true
        };
    }

    const phoneticVariants = generatePhoneticVariants(queryLower);
    for (const variant of phoneticVariants) {
        const idx = textLower.indexOf(variant.toLowerCase());
        if (idx >= 0) {
            return {
                score: 90,
                index: idx,
                matched: true
            };
        }
    }

    const words = textLower.split(/\s+/);
    let bestScore = 0;
    let bestIndex = -1;

    for (const word of words) {
        if (word.length < 2) continue;
        const distance = levenshteinDistance(word, queryLower);
        const maxLen = Math.max(word.length, queryLower.length);
        const similarity = 1 - distance / maxLen;
        const score = similarity * 80;

        if (score > bestScore && similarity > 0.6) {
            bestScore = score;
            bestIndex = textLower.indexOf(word);
        }
    }

    return {
        score: bestScore,
        index: bestIndex,
        matched: bestScore > 0
    };
}

/**
 * Highlight matched substring safely inside plain text
 */
function highlightMatch(text, query, matchIndex) {
    const rawText = String(text ?? "");
    if (!rawText || !query) return escapeHtmlAttr(rawText);

    const textLower = rawText.toLowerCase();
    const queryLower = String(query).toLowerCase().trim();
    const variants = generatePhoneticVariants(queryLower);

    let startIdx = typeof matchIndex === "number" && matchIndex >= 0 ? matchIndex : -1;
    let matchLen = 0;

    if (startIdx >= 0 && startIdx < rawText.length) {
        const candidate = variants.find((v) => textLower.startsWith(v.toLowerCase(), startIdx));
        matchLen = candidate ? candidate.length : Math.min(queryLower.length, rawText.length - startIdx);
    } else {
        for (const v of variants) {
            const idx = textLower.indexOf(v.toLowerCase());
            if (idx >= 0) {
                startIdx = idx;
                matchLen = v.length;
                break;
            }
        }
    }

    if (startIdx < 0 || matchLen <= 0) {
        return escapeHtmlAttr(rawText);
    }

    const before = escapeHtmlAttr(rawText.slice(0, startIdx));
    const matched = escapeHtmlAttr(rawText.slice(startIdx, startIdx + matchLen));
    const after = escapeHtmlAttr(rawText.slice(startIdx + matchLen));

    return `${before}<span class="match-highlight">${matched}</span>${after}`;
}

/**
 * Enhanced suggestion rendering with Devanagari, Roman transliteration, and meanings
 */
function renderEnhancedSuggestions(suggestions, dropdown, dropdownId, query) {
    if (!dropdown) return;

    if (!suggestions || suggestions.length === 0) {
        dropdown.innerHTML = '<div class="no-suggestions">कोई परिणाम नहीं मिला</div>';
        dropdown.classList.add("show");
        return;
    }

    const inputMap = {
        upaSuggestions: "upasarga",
        dhatuSuggestions: "dhatu",
        pratSuggestions: "pratyaya"
    };
    const inputId = inputMap[dropdownId] || dropdownId;

    const prepared = suggestions.map((item, index) => {
        let rawValue = "";
        let meaning = "";
        let typeLabel = "";
        let score = typeof item._matchScore === "number" ? item._matchScore : 0;

        if (item._kind === "upasarga" || (!item.key && item.id !== undefined)) {
            rawValue = item.id || "";
            meaning = item.label || "";
            typeLabel = "उपसर्ग";
            const matchResult = fuzzyMatchScore(`${rawValue} ${meaning}`, query);
            if (!score) score = matchResult.score;
        } else if (item._kind === "pratyaya" || (!item.label && (item.real || item.type || item.lopa))) {
            rawValue = item.key || "";
            meaning = `${item.real || ""} ${item.type || ""} ${item.lopa || ""}`.trim();
            typeLabel = "प्रत्यय";
            const matchResult = fuzzyMatchScore(`${rawValue} ${meaning}`, query);
            if (!score) score = matchResult.score;
        } else {
            rawValue = item.key || "";
            meaning = item.label || item.clean || "";
            typeLabel = "धातु";
            const matchResult = fuzzyMatchScore(`${rawValue} ${meaning}`, query);
            if (!score) score = matchResult.score;
        }

        const matchRes = fuzzyMatchScore(rawValue, query);
        const highlightedDev = highlightMatch(rawValue, query, matchRes.matched ? matchRes.index : -1);
        const romanText = getRomanAsciiSafe(rawValue);

        return {
            index,
            score,
            rawValue,
            highlightedDev,
            romanText,
            meaning,
            typeLabel
        };
    });

    prepared.sort((a, b) => b.score - a.score);

    const rowsHtml = prepared
        .map(
            (row) => `
        <div class="suggestion-item"
             data-value="${escapeHtmlAttr(row.rawValue)}"
             data-index="${row.index}"
             data-score="${row.score}"
             onclick="selectSuggestion('${escapeJsLiteral(inputId)}', '${escapeJsLiteral(row.rawValue)}')">
            <div class="suggestion-main">
                <div class="suggestion-devanagari sanskrit-text">${row.highlightedDev}</div>
                <div class="suggestion-details">
                    <div class="suggestion-hinglish">
                        ${row.romanText ? `<span class="suggestion-roman">${escapeHtmlAttr(row.romanText)}</span>` : ""}
                        ${row.typeLabel ? `<span class="suggestion-meta">${escapeHtmlAttr(row.typeLabel)}</span>` : ""}
                    </div>
                    <div class="suggestion-meaning">${escapeHtmlAttr(row.meaning)}</div>
                </div>
            </div>
        </div>
    `
        )
        .join("");

    const kbdHint = `
        <div class="suggestion-kbd-hint">
            <span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span>
            <span><kbd>Enter</kbd> Select</span>
            <span><kbd>Esc</kbd> Close</span>
        </div>
    `;

    dropdown.innerHTML = rowsHtml + kbdHint;
    dropdown.classList.add("show");
}

/**
 * Sort suggestion items by their score
 */
function sortSuggestionsByScore(dropdown) {
    if (!dropdown) return;
    const items = Array.from(dropdown.querySelectorAll(".suggestion-item"));
    if (items.length <= 1) return;

    items.sort((a, b) => (parseFloat(b.dataset.score) || 0) - (parseFloat(a.dataset.score) || 0));
    const kbdHint = dropdown.querySelector(".suggestion-kbd-hint");
    items.forEach((item) => dropdown.insertBefore(item, kbdHint || null));
}

/**
 * Enhanced getSuggestions with fuzzy matching
 */
function getEnhancedSuggestions(query, type) {
    const lowerQuery = String(query || "").toLowerCase().trim();
    const maxResults = 10;
    if (!lowerQuery) return [];

    if (typeof sanskritDatabase === "undefined" || !sanskritDatabase) {
        console.warn("sanskritDatabase not loaded yet");
        return [];
    }

    let results = [];

    if (type === "upasarga") {
        const upasargas = sanskritDatabase.upasargas || [];
        results = upasargas
            .filter((u) => u && u.id)
            .map((u) => {
                const match = fuzzyMatchScore(`${u.id} ${u.label || ""}`, lowerQuery);
                return { ...u, _kind: "upasarga", _matchScore: match.score, _matched: match.matched };
            })
            .filter((u) => u._matched);
    } else if (type === "dhatu") {
        const dhatus = sanskritDatabase.dhatus || {};
        results = Object.entries(dhatus)
            .filter(([, d]) => Boolean(d))
            .map(([key, d]) => {
                const match = fuzzyMatchScore(`${key} ${d.label || ""} ${d.clean || ""}`, lowerQuery);
                return { ...d, key, label: d.label, _kind: "dhatu", _matchScore: match.score, _matched: match.matched };
            })
            .filter((d) => d._matched);
    } else if (type === "pratyaya") {
        const pratyayas = typeof pratyayaDB !== "undefined" && pratyayaDB ? pratyayaDB : {};
        results = Object.entries(pratyayas)
            .filter(([, p]) => Boolean(p))
            .map(([key, p]) => {
                const match = fuzzyMatchScore(`${key} ${p.real || ""} ${p.type || ""} ${p.lopa || ""}`, lowerQuery);
                return { ...p, key, _kind: "pratyaya", _matchScore: match.score, _matched: match.matched };
            })
            .filter((p) => p._matched);
    }

    results.sort((a, b) => (b._matchScore || 0) - (a._matchScore || 0));
    return results.slice(0, maxResults);
}

window.getSuggestions = function (query, type) {
    return getEnhancedSuggestions(query, type);
};

window.renderSuggestions = function (suggestions, dropdown, dropdownId) {
    const inputMap = {
        upaSuggestions: "upasarga",
        dhatuSuggestions: "dhatu",
        pratSuggestions: "pratyaya"
    };
    const inputId = inputMap[dropdownId];
    const query = inputId ? document.getElementById(inputId)?.value || "" : "";
    renderEnhancedSuggestions(suggestions, dropdown, dropdownId, query);
};

console.log("Enhanced suggestion system loaded!");
