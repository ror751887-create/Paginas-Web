const grid = document.querySelector("#site-grid");
const search = document.querySelector("#search");
const count = document.querySelector("#result-count");
const form = document.querySelector("#page-form");
const formMessage = document.querySelector("#form-message");
const addPageDetails = document.querySelector(".add-page");
document.querySelector(".submit-link").addEventListener("click", () => {
  addPageDetails.open = true;
});
const categoryButtons = [...document.querySelectorAll(".category")];
let activeCategory = "Todos";
const storageKey = "enlace-pages";

function loadSites() {
  const saved = localStorage.getItem(storageKey);
  return saved ? JSON.parse(saved) : [];
}

let sites = loadSites();

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function isSafeUrl(value) {
  const url = value.trim();
  if (!url || url.startsWith("//")) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return /^https?:\/\//i.test(url);
  return true;
}

function renderSites() {
  const query = search.value.trim().toLocaleLowerCase("es");
  const filtered = sites.filter((site) => {
    const matchesCategory = activeCategory === "Todos" || site.category === activeCategory;
    const searchable = `${site.name} ${site.domain} ${site.category} ${site.description}`.toLocaleLowerCase("es");
    return matchesCategory && searchable.includes(query);
  });

  count.textContent = `${filtered.length} ${filtered.length === 1 ? "sitio" : "sitios"}`;
  if (filtered.length === 0) {
    const message = sites.length === 0
      ? "Todavía no has añadido páginas. Usa “Añadir una página web” para guardar tu primer proyecto."
      : "No encontramos páginas con esa búsqueda. Prueba con otra palabra o categoría.";
    grid.innerHTML = `<p class="empty-state">${message}</p>`;
    return;
  }

  grid.innerHTML = filtered.map((site) => `
    <article class="site-card">
      <div class="card-top">
        <span class="site-icon" aria-hidden="true">${escapeHtml(site.name.slice(0, 1).toUpperCase())}</span>
        <div class="card-title">
          <h3>${escapeHtml(site.name)}</h3>
          <span>${escapeHtml(site.category)}</span>
        </div>
      </div>
      <p>${escapeHtml(site.description)}</p>
      <div class="card-footer">
        <span class="tag">${escapeHtml(site.url)}</span>
        <a class="visit" href="${escapeHtml(site.url)}" target="_blank" rel="noopener noreferrer">Abrir página ↗</a>
        <button class="remove-page" type="button" data-id="${escapeHtml(site.id)}" aria-label="Eliminar ${escapeHtml(site.name)}">Eliminar</button>
      </div>
    </article>`).join("");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = new FormData(form);
  const page = {
    id: crypto.randomUUID(),
    name: values.get("name").trim(),
    url: values.get("url").trim(),
    category: values.get("category"),
    description: values.get("description").trim()
  };
  if (!isSafeUrl(page.url)) {
    formMessage.textContent = "Escribe un enlace web http/https o una ruta de tu sitio (por ejemplo, /ropa/tienda.html).";
    return;
  }

  sites = [...sites, page];
  localStorage.setItem(storageKey, JSON.stringify(sites));
  form.reset();
  formMessage.textContent = "Página guardada.";
  renderSites();
});

grid.addEventListener("click", (event) => {
  const button = event.target.closest(".remove-page");
  if (!button) return;
  sites = sites.filter((site) => site.id !== button.dataset.id);
  localStorage.setItem(storageKey, JSON.stringify(sites));
  renderSites();
});

search.addEventListener("input", renderSites);
categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    categoryButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    renderSites();
  });
});

renderSites();
