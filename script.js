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

// Dictionary mapping plot keywords to dynamic emoji sets
const emojiMap = {
    space: "🚀🌌", war: "⚔️💥", fight: "🥊", love: "❤️💍", romance: "💖", 
    ship: "🚢🌊", scary: "👻☠️", ghost: "👻", killer: "🔪🩸", murder: "🩸", 
    magic: "🧙‍♂️🪄", dragon: "🐉", car: "🚗💨", race: "🏎️", police: "🚓🕵️", 
    hero: "🦸‍♂️", lion: "🦁", cat: "🐱", dog: "🐶", time: "⏳⏰", travel: "🧳", 
    dream: "💤🌀", mind: "🧠", futuristic: "🤖🛸", monster: "👹", school: "🎒"
};

// Auto-generate emojis by scanning the movie plot text
function generateDynamicEmojis(plot, genres) {
    let output = "🎬 ";
    const lowerPlot = plot.toLowerCase();
    
    Object.keys(emojiMap).forEach(key => {
        if (lowerPlot.includes(key)) {
            output += emojiMap[key] + " ";
        }
    });
    
    // Fallback configurations if no keywords hit
    if (output === "🎬 ") {
        if (genres.includes("Horror")) output += "👻🩸";
        else if (genres.includes("Comedy")) output += "😂🎭";
        else if (genres.includes("Action")) output += "💥🔫";
        else if (genres.includes("Romance")) output += "💕🌹";
        else output += "🎥🍿";
    }
    return output;
}

// Fetch a random completely free show entry using TVmaze (No Key Required)
async function fetchRandomMovie() {
    loadingEl.classList.remove("hidden");
    messageEl.textContent = "";
    submitBtn.disabled = true;
    nextBtn.classList.add("hidden");
    revealBtn.classList.add("hidden");
    
    try {
        // Pick a random ID between 1 and 1500 containing famous global titles
        const randomId = Math.floor(Math.random() * 1500) + 1;
        const response = await fetch(`https://tvmaze.com{randomId}`);
        
        if (!response.ok) throw new Error("Server busy");
        const movie = await response.json();
        
        // Ensure data row has an explicit summary field
        if (movie && movie.name && movie.summary) {
            // Strip out API-provided HTML tags like <p> and <b>
            const cleanPlot = movie.summary.replace(/<\/?[^>]+(>|$)/g, "");
            
            // Mask the actual answer name inside the plot to prevent cheating
            let maskedPlot = cleanPlot;
            const titleWords = movie.name.split(" ");
            titleWords.forEach(word => {
                if (word.length > 2) {
                    const regex = new RegExp(`\\b${word}\\b`, "gi");
                    maskedPlot = maskedPlot.replace(regex, "______");
                }
            });

            const genresList = movie.genres.length > 0 ? movie.genres.join(", ") : "Drama / Feature";
            const releaseYear = movie.premiered ? movie.premiered.split("-")[0] : "N/A";

            currentMovie = {
                title: movie.name,
                genre: genresList,
                year: releaseYear,
                emojis: generateDynamicEmojis(cleanPlot, genresList),
                plot: maskedPlot
            };

            renderGameDisplay();
        } else {
            // If the random ID returns blank parameters, instantly fetch another one
            fetchRandomMovie();
        }
    } catch (error) {
        console.error("Fetch dropped, retrying dynamic ID sequence:", error);
        fetchRandomMovie(); 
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

    // Clears out all extra punctuation, spaces, and hyphens for exact matching
    const sanitize = (str) => str.replace(/[^a-z0-9]/g, "");

    if (sanitize(userGuess) === sanitize(correctAnswer)) {
        messageEl.textContent = `🎉 Correct! The answer was "${currentMovie.title}".`;
        messageEl.className = "correct";
        score++;
        scoreEl.textContent = score;
        wrapRoundState();
    } else {
        messageEl.textContent = "❌ Incorrect title name match! Try again.";
        messageEl.className = "incorrect";
    }
}

function wrapRoundState() {
    submitBtn.disabled = true;
    nextBtn.classList.remove("hidden");
    revealBtn.classList.add("hidden");
}

// Global UI Action Listeners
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

// Instantiate app generation routine on bootstrap launch
fetchRandomMovie();
