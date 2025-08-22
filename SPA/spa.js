function topTags(itens, n) {
  if (!Array.isArray(itens) || itens.length === 0) return [];

  const freq = {};

  itens.forEach(item => {
    (item.tags || []).forEach(tag => {
      const norm = tag.toLowerCase();
      freq[norm] = (freq[norm] || 0) + 1;
    });
  });

  return Object.entries(freq)
    .sort((a, b) => {
      if (b[1] === a[1]) return a[0].localeCompare(b[0]); 
      return b[1] - a[1];
    })
    .slice(0, n)
    .map(([tag]) => tag);
}

class Item {
  constructor(id, nome, tags = []) {
    this.id = id;
    this.nome = nome;
    this.tags = tags.map(t => t.toLowerCase());
  }
}

class Catalogo {
  constructor() {
    this.itens = [];
  }

  adicionarItem(item) {
    this.itens.push(item);
  }

  buscarPorTag(tag) {
    const norm = tag.toLowerCase();
    return this.itens.filter(i => i.tags.includes(norm));
  }

  topTags(n) {
    return topTags(this.itens, n);
  }
}

function showPage(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
  document.getElementById(page).classList.remove("hidden");
  if (page === "favorites") renderFavorites();
}

async function searchPokemon() {
  const query = document.getElementById("query").value.trim().toLowerCase();
  const resultsDiv = document.getElementById("results");
  const feedback = document.getElementById("feedback");

  resultsDiv.innerHTML = "";
  feedback.textContent = "Carregando...";

  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);
    if (!res.ok) throw new Error("Pokémon não encontrado");

    const data = await res.json();
    feedback.textContent = "";

    const card = createCard({
      id: data.id,
      nome: data.name,
      image: data.sprites.front_default,
      tags: data.types.map(t => t.type.name)
    });

    resultsDiv.appendChild(card);

  } catch (err) {
    feedback.textContent = "Erro: " + err.message;
  }
}

function createCard(item, isFav = false) {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <img src="${item.image}" alt="${item.nome}">
    <p>${item.nome}</p>
    <button>${isFav ? "Remover" : "Favoritar"}</button>
  `;

  const btn = card.querySelector("button");
  btn.addEventListener("click", () => toggleFavorite(item));

  return card;
}


function getFavorites() {
  return JSON.parse(localStorage.getItem("favorites") || "[]");
}
function saveFavorites(favs) {
  localStorage.setItem("favorites", JSON.stringify(favs));
}
function toggleFavorite(item) {
  let favs = getFavorites();
  if (favs.find(f => f.id === item.id)) {
    favs = favs.filter(f => f.id !== item.id);
  } else {
    favs.push(item);
  }
  saveFavorites(favs);
  renderFavorites();
}
function renderFavorites() {
  const favList = document.getElementById("fav-list");
  const topTagsList = document.getElementById("top-tags");
  favList.innerHTML = "";
  topTagsList.innerHTML = "";

  const favs = getFavorites();
  if (favs.length === 0) {
    favList.innerHTML = "<p>Nenhum favorito ainda.</p>";
  } else {
    favs.forEach(item => favList.appendChild(createCard(item, true)));

    const catalogo = new Catalogo();
    favs.forEach(f => catalogo.adicionarItem(new Item(f.id, f.nome, f.tags)));

    const tops = catalogo.topTags(3); 
    tops.forEach(tag => {
      const li = document.createElement("li");
      li.textContent = tag;
      topTagsList.appendChild(li);
    });
  }
}

async function loadInitialPokemons() {
  const resultsDiv = document.getElementById("results");
  const feedback = document.getElementById("feedback");

  feedback.textContent = "Carregando iniciais...";
  resultsDiv.innerHTML = "";

  try {
    for (let id of [1, 4, 7, 25]) { 
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
      const data = await res.json();

      const card = createCard({
        id: data.id,
        nome: data.name,
        image: data.sprites.front_default,
        tags: data.types.map(t => t.type.name)
      });

      resultsDiv.appendChild(card);
    }
    feedback.textContent = "";
  } catch (err) {
    feedback.textContent = "Erro ao carregar iniciais";
  }
}

window.onload = loadInitialPokemons;
