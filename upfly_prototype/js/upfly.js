// =======================================================
//  UPFLY.JS — SISTEMA DE FEED TIPO TIKTOK PARA VIDEOJUEGOS
// =======================================================

// Detecta la tarjeta activa basada en el centro de la pantalla
function getVisibleCard() {
  const cards = Array.from(document.querySelectorAll("#feed > section"));
  const center = window.innerHeight / 2;

  return cards.reduce((closest, card) => {
    const rect = card.getBoundingClientRect();
    const distance = Math.abs(rect.top - center);

    if (!closest || distance < closest.distance) {
      return { card, distance };
    }
    return closest;
  }, null)?.card;
}

// Cargar lista de juegos
async function loadGamesList() {
  const res = await fetch("./js/games-list.json");
  return await res.json();
}


// Renderizar tarjetas
function renderGames(list) {
  const feed = document.getElementById("feed");
  feed.innerHTML = "";

  list.forEach(game => {
    const card = document.createElement("section");
    card.className = "game-container snap-start relative overflow-hidden";
    card.dataset.gameUrl = game.gameUrl;

    card.innerHTML = `

      <!-- VIDEO PREVIEW -->
      <video class="videoGame absolute top-0 left-0 w-full h-full object-cover"
             src="${game.video}"
             muted playsinline preload="auto"></video>

      <!-- CONTENEDOR DE JUEGO (vacío al inicio) -->
      <div class="gameArea absolute top-0 left-0 w-full h-full hidden bg-black"></div>

      <!-- INFO DEL CREADOR -->
      <div class="absolute bottom-28 left-0 w-full bg-black/40 p-4 backdrop-blur-sm z-10">
        <div class="flex items-center gap-3">
          <img src="${game.creatorImg}" class="w-12 h-12 rounded-full border border-white">
          <div>
            <p class="font-bold">@${game.creator}</p>
            <p class="text-sm text-gray-300">${game.title} · ${game.plays} jugadas</p>
          </div>
        </div>
      </div>
    `;

    feed.appendChild(card);
  });

  setupVideoAutoPlay();
  setupVideoTouchToPlayGame();
  setupJugarButton();
}


// Autoplay de videos con IntersectionObserver
function setupVideoAutoPlay() {
  const cards = document.querySelectorAll("#feed > section");

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const card = entry.target;
      const video = card.querySelector("video");
      const gameArea = card.querySelector(".gameArea");

      if (!video) return;

      if (entry.isIntersecting) {
        if (gameArea.classList.contains("hidden")) {
          video.play().catch(() => {});
        }
      } else {
        video.pause();
        destroyGame(card);
      }
    });
  }, { threshold: 0.6 });

  cards.forEach(c => observer.observe(c));
}


// Al tocar el video → carga juego
function setupVideoTouchToPlayGame() {
  const cards = document.querySelectorAll("#feed > section");

  cards.forEach(card => {
    const video = card.querySelector("video");
    video.addEventListener("click", () => loadGame(card));
  });
}


// Botón “Jugar” del ribbon inferior
function setupJugarButton() {
  document.getElementById("open-game").addEventListener("click", () => {
    const card = getVisibleCard();
    if (card) loadGame(card);
  });
}


// Cargar juego dentro de la tarjeta
function loadGame(card) {
  const video = card.querySelector("video");
  const gameArea = card.querySelector(".gameArea");
  const url = card.dataset.gameUrl;

  video.pause();
  video.classList.add("hidden");

  gameArea.classList.remove("hidden");
  gameArea.innerHTML = `<iframe src="${url}" class="w-full h-full border-0"></iframe>`;
}


// Destruir juego al salir del card
function destroyGame(card) {
  const video = card.querySelector("video");
  const gameArea = card.querySelector(".gameArea");

  if (gameArea && !gameArea.classList.contains("hidden")) {
    gameArea.innerHTML = "";
    gameArea.classList.add("hidden");
    video.classList.remove("hidden");
  }
}


// Inicialización
document.addEventListener("DOMContentLoaded", async () => {
  const list = await loadGamesList();
  renderGames(list);
});
