const API_KEY = "d2226f6507e3e5a2b8a11bc57cd9858b";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_URL = "https://image.tmdb.org/t/p";

const movieGrid = document.getElementById("movie-grid");
const searchInput = document.getElementById("search-input");
const hero = document.getElementById("hero");
const heroTitle = document.getElementById("hero-title");
const heroDescription = document.getElementById("hero-description");
const navbar = document.querySelector(".navbar");

// Navbar scroll effect
window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 50);
});

// Fetch now playing movies
async function fetchNowPlaying() {
    const url = `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=1`;
    const response = await fetch(url);
    const data = await response.json();
    return data.results;
}

// Search movies
async function searchMovies(query) {
    const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=ko-KR&query=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    const data = await response.json();
    return data.results;
}

// Set hero banner with a random featured movie
function setHeroBanner(movies) {
    const featured = movies[Math.floor(Math.random() * Math.min(5, movies.length))];
    if (featured && featured.backdrop_path) {
        hero.style.backgroundImage = `url(${IMG_URL}/original${featured.backdrop_path})`;
        heroTitle.textContent = featured.title;
        heroDescription.textContent = featured.overview || "";
    }
}

// Render movie cards
function renderMovies(movies) {
    movieGrid.innerHTML = "";

    if (movies.length === 0) {
        movieGrid.innerHTML = '<div class="loading">검색 결과가 없습니다.</div>';
        return;
    }

    movies.forEach((movie) => {
        if (!movie.poster_path) return;

        const card = document.createElement("div");
        card.className = "movie-card";

        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

        card.innerHTML = `
            <img src="${IMG_URL}/w500${movie.poster_path}" alt="${movie.title}" loading="lazy">
            <div class="movie-info">
                <div class="movie-title">${movie.title}</div>
                <div class="movie-date">${movie.release_date || "N/A"}</div>
                <div class="movie-rating">⭐ ${rating}</div>
            </div>
        `;

        movieGrid.appendChild(card);
    });
}

// Search with debounce
let searchTimeout;
searchInput.addEventListener("input", (e) => {
    clearTimeout(searchTimeout);
    const query = e.target.value.trim();

    searchTimeout = setTimeout(async () => {
        if (query.length === 0) {
            const movies = await fetchNowPlaying();
            renderMovies(movies);
            setHeroBanner(movies);
        } else {
            const results = await searchMovies(query);
            renderMovies(results);
        }
    }, 400);
});

// Init
async function init() {
    movieGrid.innerHTML = '<div class="loading">영화를 불러오는 중...</div>';
    const movies = await fetchNowPlaying();
    setHeroBanner(movies);
    renderMovies(movies);
}

init();
