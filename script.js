// Base configuration targeting the free movie catalog search endpoint
const API_URL = "https://iamidiotareyoutoo.com"; 

let currentMovie = null;
let score = 0;

// Core DOM Selectors
const genreEl = document.getElementById("hint-genre");
const yearEl = document.getElementById("hint-year");
const emojisEl = document.getElementById("hint-emojis");
const plotEl = document.getElementById("hint-plot");
const inputEl = document.getElementById("guess-input");
const submitBtn = document.getElementById("submit-btn");
const nextBtn = document.getElementById("next-btn");
const revealBtn = document.getElementById("reveal-btn");
const messageEl = document.getElementById("message");
const scoreEl = document.getElementById("score");
const loadingEl = document.getElementById("loading");

// Dictionary mapping actor genres/keywords to unique emoji arrays
const actorEmojiMap = {
    "Tom Cruise": "✈️🏍️🏃‍♂️",
    "Robert Downey Jr.": "🤖🛡️🕶️",
    "Scarlett Johansson": "🕷️👱‍♀️💥",
    "Leonardo DiCaprio": "🚢🌀👑",
    "Keanu Reeves": "🕶️💊🥋",
    "Brad Pitt": "🧼🥊🪓",
    "Johnny Depp": "🏴‍☠️⚔️🎩",
    "Christian Bale": "🦇🏎️🃏"
};

// Parse actor data strings to create unique visual hints
function generateDynamicEmojis(actors) {
    let output = "🎬 ";
    if (!actors) return output + "🎥🍿";

    // Loop through actor dictionary keys to check for metadata matches
    Object.keys(actorEmojiMap).forEach(actor => {
        if (actors.includes(actor)) {
            output += actorEmojiMap[actor] + " ";
        }
    });

    // Default visual anchor fallback if no special actors match
    if (output === "🎬 ") {
        output += "🎥🍿⭐";
    }
    return output;
}

// Fetch a dynamic payload entry targeting mainstream Hollywood movie entries
async function fetchRandomMovie() {
    loadingEl.classList.remove("hidden");
    messageEl.textContent = "";
    submitBtn.disabled = true;
    nextBtn.classList.add("hidden");
    revealBtn.classList.add("hidden");
    
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        
        if (data.description && data.description.length > 0) {
            // Select a random entry from the returned catalog
            const randomIndex = Math.floor(Math.random() * data.description.length);
            const movie = data.description[randomIndex];

            // Store cleanly mapped data parameters
            currentMovie = {
                title: movie["#TITLE"],
                genre: "Feature Film", 
                year: movie["#YEAR"],
                actors: movie["#ACTORS"] || "Famous Hollywood actors",
                emojis: generateDynamicEmojis(movie["#ACTORS"]),
                plot: `This iconic film stars ${movie["#ACTORS"] || "top Hollywood talent"} and features ranking position rank #${movie["#RANK"] || "N/A"} on classic box office charts.`
            };

            renderGameDisplay();
        } else {
            throw new Error("Invalid API layout response structure");
        }
    } catch (error) {
        console.error("API Fetch Error:", error);
        messageEl.textContent = "⚠️ Network connectivity issues fetching movie assets. Retrying...";
        messageEl.className = "incorrect";
        // Attempt an automatic retry sequence if server is busy
        setTimeout(fetchRandomMovie, 3000);
    } finally {
        loadingEl.classList.add("hidden");
    }
}

function renderGameDisplay() {
    genreEl.textContent = currentMovie.genre;
    yearEl.textContent = currentMovie.year;
    emojisEl.textContent = currentMovie.emojis;
    plotEl.textContent = currentMovie.plot;
    
    inputEl.value = "";
    submitBtn.disabled = false;
    nextBtn.classList.add("hidden");
    revealBtn.classList.remove("hidden");
}

function verifyUserSelection() {
    if (!currentMovie) return;
    
    const userGuess = inputEl.value.trim().toLowerCase();
    const correctAnswer = currentMovie.title.toLowerCase();

    // Helper regex to clean up special structural characters, punctuation, and spaces
    const sanitize = (str) => str.replace(/[^a-z0-9]/g, "");

    if (sanitize(userGuess) === sanitize(correctAnswer)) {
        messageEl.textContent = `🎉 Correct! The answer was "${currentMovie.title}".`;
        messageEl.className = "correct";
        score++;
        scoreEl.textContent = score;
        wrapRoundState();
    } else {
        messageEl.textContent = "❌ Incorrect title name match pattern! Try again.";
        messageEl.className = "incorrect";
    }
}

function wrapRoundState() {
    submitBtn.disabled = true;
    nextBtn.classList.remove("hidden");
    revealBtn.classList.add("hidden");
}

// Global Event Listeners
submitBtn.addEventListener("click", verifyUserSelection);
inputEl.addEventListener("keypress", (e) => { 
    if (e.key === "Enter") verifyUserSelection(); 
});

revealBtn.addEventListener("click", () => {
    messageEl.textContent = `👁️ The answer was: ${currentMovie.title}`;
    messageEl.className = "incorrect";
    wrapRoundState();
});

nextBtn.addEventListener("click", fetchRandomMovie);

// Initiate primary app generation workflow on page load
fetchRandomMovie();

