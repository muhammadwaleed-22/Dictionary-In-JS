let data = {};

fetch("data.json")
    .then(response => response.json())
    .then(json => data = json)
    .catch(err => console.error("Failed to load dictionary:", err));

function similarity(s1, s2) {
    let longer = s1.length > s2.length ? s1 : s2;
    let shorter = s1.length > s2.length ? s2 : s1;
    let longerLength = longer.length;
    if (longerLength === 0) return 1.0;

    let same = 0;
    for (let i = 0; i < shorter.length; i++) {
        if (s1[i] === s2[i]) same++;
    }
    return same / longerLength;
}

function getCloseMatches(word, possibilities, n = 1, cutoff = 0.6) {
    return possibilities
        .map(p => ({ word: p, score: similarity(word, p) }))
        .filter(obj => obj.score >= cutoff)
        .sort((a, b) => b.score - a.score)
        .slice(0, n)
        .map(obj => obj.word);
}

function translate(word) {
    const lowerWord = word.toLowerCase();

    if (data[lowerWord]) {
        return data[lowerWord];
    } else if (data[word[0].toUpperCase() + word.slice(1)]) {
        return data[word[0].toUpperCase() + word.slice(1)];
    } else if (data[word.toUpperCase()]) {
        return data[word.toUpperCase()];
    } else {
        const matches = getCloseMatches(lowerWord, Object.keys(data));
        if (matches.length > 0) {
            return { suggestion: matches[0] };
        } else {
            return "No definition found!";
        }
    }
}

const input = document.getElementById("searchInput");
const resultDiv = document.getElementById("result");
const clearBtn = document.getElementById("clearBtn");

/* 🔴 LIVE SEARCH (AS IT WAS) */
input.addEventListener("keyup", () => {
    const word = input.value.trim();
    if (word === "") {
        resultDiv.innerHTML = "";
        return;
    }
    const output = translate(word);
    displayResult(word, output);
});

/* 🟢 ENTER KEY (ADDED, NOT REMOVED) */
input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        const word = input.value.trim();
        if (word === "") return;
        const output = translate(word);
        displayResult(word, output);
    }
});

clearBtn.addEventListener("click", () => {
    input.value = "";
    resultDiv.innerHTML = "";
});

/* 🟢 SUGGESTION CLICK RUN */
function runSuggestion(word) {
    input.value = word;
    const output = translate(word);
    displayResult(word, output);
}

function displayResult(word, output) {

    if (typeof output === "object" && output.suggestion) {
        resultDiv.innerHTML = `
            <p class="text-gray-500 mb-3">Word not found</p>
            <button 
                onclick="runSuggestion('${output.suggestion}')"
                class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
                Did you mean "${output.suggestion}"?
            </button>
        `;
        return;
    }

    if (Array.isArray(output)) {
        resultDiv.innerHTML = `
            <h2 class="text-2xl font-bold text-gray-900 mb-3">${word.toLowerCase()}</h2>
            ${output.map(def => `<p class="text-gray-500 mb-2">${def}</p>`).join("")}
        `;
    } else {
        resultDiv.innerHTML = `
            <p class="text-gray-500 italic">${output}</p>
        `;
    }
}
