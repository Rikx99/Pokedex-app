let currentOffset = 0;
let currentPokemonList = [];
let currentDetailIndex = null;

document.addEventListener("DOMContentLoaded", () => {
    loadpokemon(0);
});

const loader = document.getElementById("loader");
const table = document.getElementById("pokemonTable");
const tbody = document.getElementById("pokemonTableBody");
const detailPanel = document.getElementById("detailPanel");

function showLoader() {
    loader.classList.remove("hidden");
    table.classList.add("hidden");
}

function hideLoader() {
    loader.classList.add("hidden");
    table.classList.remove("hidden");
}

async function loadpokemon(offset = 0) {
    try {
        closeDetailPanel();
        showLoader();

        const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=20&offset=${offset}`);
        const data = await response.json();
        currentOffset = offset;

        const pokemonPromises = data.results.map(async (pokemon, index) => {
            const detailResponse = await fetch(pokemon.url);
            const detail = await detailResponse.json();
            return { ...detail, listIndex: index };
        });

        currentPokemonList = await Promise.all(pokemonPromises);
        displayPokemonTable(currentPokemonList);
        updatePagination(data, offset);

        await new Promise(r => setTimeout(r, 800));
        hideLoader();

    } catch (error) {
        console.error(error);
    }
}

tbody.addEventListener("click", function (e) {
    const row = e.target.closest("tr");
    if (!row) return;

    const index = Number(row.dataset.index);

    if (currentDetailIndex === index) {
        closeDetailPanel();
        currentDetailIndex = null;
        return;
    }

    showPokemonDetail(currentPokemonList[index]);
    currentDetailIndex = index;
});

function closeDetailPanel() {
    detailPanel.classList.add("opacity-0");
    detailPanel.classList.add("translate-x-[120%]");
    detailPanel.classList.add("hidden");
   
}

document.getElementById("closeDetail").addEventListener("click", closeDetailPanel);

function showPokemonDetail(pokemon) {

    detailPanel.classList.remove("hidden");

    void detailPanel.offsetWidth;

    detailPanel.classList.remove("opacity-0");
    detailPanel.classList.remove("translate-x-[120%]");

    document.getElementById("detailImage").src =
        pokemon.sprites.other["official-artwork"].front_default;

    document.getElementById("detailNome").textContent = pokemon.name.toUpperCase();
    document.getElementById("detailId").textContent = "#" + pokemon.id.toString().padStart(3, "0");

    document.getElementById("detailTypes").innerHTML =
        pokemon.types.map(t => createTypeBadge(t.type.name)).join(" ");

    document.getElementById("detailStats").innerHTML =
        pokemon.stats.map(s => `${s.stat.name}: ${s.base_stat}`).join("<br>");
}

function displayPokemonTable(pokemonList) {
    tbody.innerHTML = "";

    pokemonList.forEach((pokemon, index) => {
        const row = document.createElement("tr");
        row.dataset.index = index;

        row.classList.add(
            "odd:bg-white",
            "even:bg-slate-50",
            "hover:bg-gray-100",
            "cursor-pointer",
            "transition"
        );

        row.innerHTML = `
        <td class="px-3 py-2 text-center">
            <img src="${pokemon.sprites.front_default}" class="w-12 h-12 mx-auto">
        </td>
        <td class="px-3 py-2 font-semibold capitalize">${pokemon.name}</td>
        <td class="px-3 py-2 text-center">#${pokemon.id.toString().padStart(3, "0")}</td>
        <td class="px-3 py-2"><div class="flex gap-2 flex-wrap">
            ${pokemon.types.map(t => createTypeBadge(t.type.name)).join("")}
        </div></td>
        <td class="px-3 py-2 text-center">${pokemon.height}</td>
        <td class="px-3 py-2 text-center">${pokemon.weight}</td>
        `;

        tbody.appendChild(row);
    });
}

function createTypeBadge(type){
    const color = {
        fire: "#EE8130", water: "#6390F0", grass: "#7AC74C", electric: "#F7D02C",
        rock: "#B6A136", ground: "#E2BF65", ice: "#96D9D6", dragon: "#6F35FC",
        dark: "#705746", psychic: "#F95587", fairy: "#D685AD", fighting: "#C22E28",
        flying: "#A98FF3", bug: "#A6B91A", poison: "#A33EA1", ghost: "#735797",
        steel: "#B7B7CE", normal: "#A8A77A"
    };
    return `<span class="badgeTipo" style="background:${color[type]};">${type}</span>`;
}

function updatePagination(data, offset) {
    const pageInfo = document.getElementById("pageInfo");
    const currentPage = Math.floor(offset / 20) + 1;
    const totalPages = Math.ceil(data.count / 20);
    pageInfo.textContent = `Page ${currentPage} of ${totalPages} (${data.count} total Pokèmon)`;
}
