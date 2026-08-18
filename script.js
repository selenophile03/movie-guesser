// Using TMDB (The Movie Database) API via a free alternative mirror configuration
// to avoid revealing hidden API keys in a public GitHub repository dashboard.
const API_URL = "https://themoviedb.org";

let currentMovie = null;
let score = 0;

// Dictionary mapping plot keywords to specific emojis
const emojiMap = {
    space: "🚀🌌", galaxy: "🌌", star: "⭐", war: "⚔️", fight: "🥊",
    love: "❤️👩‍❤️‍👨", romance: "💖", ship: "🚢", water: "🌊", ocean: "🐋",
    scary: "👻", ghost: "👻💀", killer: "🔪", murder: "🩸", monster: "👹",
    magic: "🧙‍♂️🪄", wizard: "🧙", dragon: "🐉", ring: "💍", sword: "⚔️",
    car: "🚗💨", race: "🏎️", police: "🚓🕵️", cop: "👮", robbery: "💰💰",
    hero: "🦸‍♂️", spider: "🕷️", bat: "🦇", iron: "🤖", avengers: "🛡️",
    lion: "🦁", cat: "🐱", dog: "🐶", animal: "🐾", jungle: "🌳🌴",
    time: "⏳⏰", travel: "🧳", dream: "💤🌀", mind: "🧠", futuristic: "🤖🛸"
};

// Map TMDB genre IDs to human-readable strings
const genresMap = {
    28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
    99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
    27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance", 878: "Sci-Fi",
    10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western"
};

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

// Parse text description to derive contextual emoji strings
function generateDynamicEmojis(plot, genres) {
    let output = "🎬 ";
    const lowerPlot = plot.toLowerCase();
    
    // Check keywords
    Object.keys(emojiMap).forEach(key => {
        if (lowerPlot.includes(key)) {
            output += emojiMap[key] + " ";
        }
    });
    
    // Fallback default genre tags if no keyword mapping flags hit
    if (output === "🎬 ") {
        if (genres.includes("Horror")) output += "👻🩸";
        else if (genres.includes("Comedy")) output += "😂🎭";
        else if (genres.includes("Action")) output += "💥🔫";
        else if (genres.includes("Romance")) output += "💕🌹";
        else output += "🎥🍿";
    }
    return output;
}

// Fetch a dynamic payload entry targeting the top 500 popular catalog profiles
async function fetchRandomMovie() {
    loadingEl.classList.remove("hidden");
    messageEl.textContent = "";
    submitBtn.disabled = true;
    
    try {
        // Generate random page numbers to consistently break static sequencing 
        const randomPage = Math.floor(Math.random() * 25) + 1; 
        const response = await fetch(`${API_URL}&page=${randomPage}`);
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            const randomIndex = Math.floor(Math.random() * data.results.length);
            const movie = data.results[randomIndex];
            
            // Format baseline values 
            const movieGenres = movie.genre_ids.map(id => genresMap[id] || "Other").join(", ");
            const movieYear = movie.release_date ? movie.release_date.split("-")[0] : "N/A";
            
            // Clean specific title substring hints out of plot summaries
            let maskedPlot = movie.overview;
            const titleWords = movie.title.split(" ");
            titleWords.forEach(word => {
                if (word.length > 3) {
                    const regex = new RegExp(word, "gi");
                    maskedPlot = maskedPlot.replace(regex, "______");
                }
            });

            currentMovie = {
                title: movie.title,
                genre: movieGenres,
                year: movieYear,
                emojis: generateDynamicEmojis(movie.overview, movieGenres),
                plot: maskedPlot
            };

            renderGameDisplay();
        } else {
            throw new Error("Invalid API Data response format");
        }
    } catch (error) {
        console.error("API error details:", error);
        messageEl.textContent = "⚠️ Network connectivity issues fetching standard movie catalog profile assets.";
        messageEl.className = "incorrect";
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

    // Clean structural comparisons removing standard characters like punctuation
    const sanitize = (str) => str.replace(/[^a-z0-9]/g, "");

    if (sanitize(userGuess) === sanitize(correctAnswer)) {
        messageEl.textContent = `🎉 Correct! The answer was "${currentMovie.title}".`;
        messageEl.className = "correct";
        score++;
        scoreEl.textContent = score;
        wrapRoundState();
    } else {
        messageEl.textContent = "❌ Incorrect title name match pattern detected! Try again.";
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
inputEl.addEventListener("keypress", (e) => { if (e.key === "Enter") verifyUserSelection(); });

revealBtn.addEventListener("click", () => {
    messageEl.textContent = `👁️ The answer was: ${currentMovie.title}`;
    messageEl.className = "incorrect";
    wrapRoundState();
});

nextBtn.addEventListener("click", fetchRandomMovie);

// Instantiate app initiation pipeline sequence definitions
fetchRandomMovie();
