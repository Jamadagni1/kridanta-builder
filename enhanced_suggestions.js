// ==================================================
// ENHANCED SUGGESTION SYSTEM FOR HINGLISH AUTOCOMPLETE
// ==================================================

function escapeHtmlText(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function escapeJsString(str) {
    return String(str ?? "")
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, "&quot;");
}

function toRomanSafe(devText) {
    if (!devText) return "";
    if (typeof devanagariToRomanAscii === "function") {
        return devanagariToRomanAscii(devText);
    }
    if (typeof window.devanagariToRomanAscii === "function") {
        return window.devanagariToRomanAscii(devText);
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

    let prevRow = new Array(s1.length + 1);
    for (let j = 0; j <= s1.length; j++) {
        prevRow[j] = j;
    }

    for (let i = 1; i <= s2.length; i++) {
        const currRow = [i];
        const ch2 = s2.charAt(i - 1);
        for (let j = 1; j <= s1.length; j++) {
            const cost = ch2 === s1.charAt(j - 1) ? 0 : 1;
            currRow[j] = Math.min(
                currRow[j - 1] + 1,
                prevRow[j] + 1,
                prevRow[j - 1] + cost
            );
        }
        prevRow = currRow;
    }

    return prevRow[s1.length];
}

/**
 * Expand query using hinglishWordMap if available
 */
function expandQueryWithHinglishMap(query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return [];

    const expanded = [q];
    if (typeof hinglishWordMap !== "undefined" && hinglishWordMap) {
        if (hinglishWordMap[q]) {
            expanded.push(hinglishWordMap[q]);
        }
        q.split(/\s+/).forEach((tok) => {
            if (hinglishWordMap[tok]) {
                expanded.push(hinglishWordMap[tok]);
            }
        });
    }
    return [...new Set(expanded)];
}

/**
 * Generate phonetic variants for Hinglish typing variations
 */
function generatePhoneticVariants(query) {
    const raw = String(query || "").trim();
    if (!raw) return [];

    const variants = [raw];

    if (typeof hasDevanagari !== "undefined" && hasDevanagari(raw)) {
        if (typeof devanagariAnusvaraToNasalClusters !== "undefined") {
            const v1 = devanagariAnusvaraToNasalClusters(raw);
            if (v1 && v1 !== raw) variants.push(v1);
        }
        if (typeof devanagariNasalClustersToAnusvara !== "undefined") {
            const v2 = devanagariNasalClustersToAnusvara(raw);
            if (v2 && v2 !== raw) variants.push(v2);
        }
        return [...new Set(variants)];
    }

    const lower = raw.toLowerCase();
    variants.push(lower);
    expandQueryWithHinglishMap(lower).forEach((mapped) => variants.push(mapped));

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
        variants.push(lower + "a");
        variants.push(lower + "e");
        variants.push(lower + "i");
        variants.push(lower + "ee");
        variants.push(lower + "u");
        variants.push(lower + "oo");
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
        const vLower = variant.toLowerCase();
        if (textLower.includes(vLower)) {
            const isMapped = typeof hinglishWordMap !== "undefined" && Boolean(hinglishWordMap[queryLower]);
            return {
                score: isMapped ? 95 : 90,
                index: textLower.indexOf(vLower),
                matched: true
            };
        }
    }

    const words = textLower.split(/\s+/);
    let bestScore = 0;
    let bestIndex = -1;

    const candidateQueries = [queryLower, ...expandQueryWithHinglishMap(queryLower)];

    for (const word of words) {
        if (word.length < 2) continue;
        for (const cq of candidateQueries) {
            const distance = levenshteinDistance(word, cq);
            const maxLen = Math.max(word.length, cq.length);
            const similarity = 1 - distance / maxLen;
            const score = similarity * 80;

            if (score > bestScore && similarity > 0.6) {
                bestScore = score;
                bestIndex = textLower.indexOf(word);
            }
        }
    }

    return {
        score: bestScore,
        index: bestIndex,
        matched: bestScore > 0
    };
}

/**
 * Highlight matched text safely
 */
function highlightMatch(text, query) {
    if (!text || !query) return escapeHtmlText(text);

    const rawText = String(text);
    const phoneticVariants = generatePhoneticVariants(query);

    if (typeof hasDevanagari !== "undefined" && hasDevanagari(query)) {
        phoneticVariants.sort((a, b) => b.length - a.length);
    }

    const matches = [];
    const rawLower = rawText.toLowerCase();

    for (const variant of phoneticVariants) {
        if (!variant || variant.length < 1) continue;
        const variantLower = variant.toLowerCase();
        let startIdx = 0;

        while ((startIdx = rawLower.indexOf(variantLower, startIdx)) > -1) {
            const endIdx = startIdx + variant.length;
            const isCovered = matches.some(
                (m) => (startIdx >= m.start && startIdx < m.end) || (endIdx > m.start && endIdx <= m.end)
            );
            if (!isCovered) {
                matches.push({ start: startIdx, end: endIdx });
            }
            startIdx = endIdx;
        }
    }

    matches.sort((a, b) => b.start - a.start);

    let result = rawText;
    for (const m of matches) {
        const before = escapeHtmlText(result.slice(0, m.start));
        const matched = escapeHtmlText(result.slice(m.start, m.end));
        const after = result.slice(m.end);
        result = `${before}<span class="match-highlight">${matched}</span>${after}`;
    }

    if (!matches.length) {
        return escapeHtmlText(rawText);
    }

    return result;
}

/**
 * Enhanced suggestion rendering with Devanagari and meanings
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

    const scoredItems = suggestions.map((item, index) => {
        let cleanValue = "";
        let meaning = "";
        let typeLabel = "";
        let score = typeof item._matchScore === "number" ? item._matchScore : 0;

        if (item._kind === "upasarga" || (!item.key && item.id !== undefined)) {
            cleanValue = item.id || "";
            meaning = item.label || "";
            typeLabel = "उपसर्ग";
            const matchResult = fuzzyMatchScore(`${cleanValue} ${meaning}`, query);
            if (!score) score = matchResult.score;
        } else if (item._kind === "pratyaya" || (!item.label && (item.real || item.type || item.lopa))) {
            cleanValue = item.key || "";
            meaning = `${item.real || ""} ${item.type || ""} ${item.lopa || ""}`.trim();
            typeLabel = "प्रत्यय";
            const matchResult = fuzzyMatchScore(`${cleanValue} ${meaning}`, query);
            if (!score) score = matchResult.score;
        } else {
            cleanValue = item.key || "";
            meaning = item.label || item.clean || "";
            typeLabel = "धातु";
            const matchResult = fuzzyMatchScore(`${cleanValue} ${meaning}`, query);
            if (!score) score = matchResult.score;
        }

        const devanagariHtml = highlightMatch(cleanValue, query);
        const hinglishRoman = toRomanSafe(cleanValue);

        return {
            index,
            score,
            cleanValue,
            devanagariHtml,
            hinglishRoman,
            meaning,
            typeLabel
        };
    });

    scoredItems.sort((a, b) => b.score - a.score);

    const itemsHtml = scoredItems
        .map(
            (row) => `
        <div class="suggestion-item"
             data-value="${escapeHtmlText(row.cleanValue)}"
             data-index="${row.index}"
             data-score="${row.score}"
             onclick="selectSuggestion('${escapeJsString(inputId)}', '${escapeJsString(row.cleanValue)}')">
            <div class="suggestion-main">
                <div class="suggestion-devanagari">${row.devanagariHtml}</div>
                <div class="suggestion-details">
                    <div class="suggestion-hinglish">
                        ${row.hinglishRoman ? `<span class="suggestion-roman">${escapeHtmlText(row.hinglishRoman)}</span>` : ""}
                        ${row.typeLabel ? `<span class="suggestion-meta">${escapeHtmlText(row.typeLabel)}</span>` : ""}
                    </div>
                    <div class="suggestion-meaning">${escapeHtmlText(row.meaning)}</div>
                </div>
            </div>
        </div>
    `
        )
        .join("");

    const kbdHintHtml = `
        <div class="suggestion-kbd-hint">
            <span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span>
            <span><kbd>Enter</kbd> Select</span>
            <span><kbd>Esc</kbd> Close</span>
        </div>
    `;

    dropdown.innerHTML = itemsHtml + kbdHintHtml;
    dropdown.classList.add("show");
}

/**
 * Sort suggestion items by their score
 */
function sortSuggestionsByScore(dropdown) {
    if (!dropdown) return;
    const items = Array.from(dropdown.querySelectorAll(".suggestion-item"));
    if (items.length <= 1) return;

    items.sort((a, b) => {
        const scoreA = parseFloat(a.dataset.score) || 0;
        const scoreB = parseFloat(b.dataset.score) || 0;
        return scoreB - scoreA;
    });

    const kbdHint = dropdown.querySelector(".suggestion-kbd-hint");
    items.forEach((item) => dropdown.insertBefore(item, kbdHint || null));
}

/**
 * Enhanced getSuggestions with Hinglish & fuzzy matching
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

// Override original functions with enhanced versions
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
    const input = inputId ? document.getElementById(inputId) : null;
    const query = input ? input.value : "";
    renderEnhancedSuggestions(suggestions, dropdown, dropdownId, query);
};

console.log("Enhanced suggestion system loaded!");
