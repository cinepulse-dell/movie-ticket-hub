/* ===== CinePulse movie ticket hub ===== */

const cards = Array.from(document.querySelectorAll(".movie-card"));
const chips = Array.from(document.querySelectorAll(".chip"));
const searchInput = document.getElementById("search");
const searchForm = document.getElementById("searchForm");
const emptyState = document.getElementById("emptyState");
const citySelect = document.getElementById("citySelect");

let activeFilter = "all";

/* ---------- Money (Pakistani rupees) ---------- */
const money = (n) => "Rs " + Number(n).toLocaleString("en-PK");

/* ---------- Filtering + search ---------- */
function applyFilters() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  let visible = 0;

  cards.forEach((card) => {
    const matchesFilter =
      activeFilter === "all" || card.dataset.language === activeFilter;

    const haystack = [
      card.dataset.title,
      card.dataset.genre,
      card.dataset.languageLabel,
      card.dataset.cinema,
    ]
      .join(" ")
      .toLowerCase();

    const show = matchesFilter && (!query || haystack.includes(query));
    card.classList.toggle("is-hidden", !show);
    if (show) visible++;
  });

  emptyState.hidden = visible > 0;
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    activeFilter = chip.dataset.filter;
    applyFilters();
  });
});

searchInput?.addEventListener("input", applyFilters);

searchForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  applyFilters();
  document.getElementById("movies").scrollIntoView({ behavior: "smooth" });
});

citySelect?.addEventListener("change", () => {
  showToast("Showing cinemas and shows in " + citySelect.value + ".");
});

/* ---------- Ticket modal ---------- */
const modal = document.getElementById("ticketModal");
const modalTitle = document.getElementById("modalTitle");
const modalMeta = document.getElementById("modalMeta");
const modalKicker = document.getElementById("modalKicker");
const showOptions = document.getElementById("showOptions");
const tierInputs = Array.from(modal.querySelectorAll('input[name="tier"]'));
const priceLabels = Array.from(modal.querySelectorAll("[data-price-for]"));
const qtyValue = document.getElementById("qtyValue");
const totalValue = document.getElementById("totalValue");
const checkoutBtn = document.getElementById("checkoutBtn");

let quantity = 2;
let currentCard = null;
let currentShow = "";

function priceFor(tier) {
  if (!currentCard) return 0;
  return Number(currentCard.dataset[tier] || 0);
}

function selectedTier() {
  return tierInputs.find((i) => i.checked) || tierInputs[0];
}

function refreshPrices() {
  priceLabels.forEach((el) => {
    el.textContent = money(priceFor(el.dataset.priceFor));
  });
  const total = priceFor(selectedTier().value) * quantity;
  qtyValue.textContent = quantity;
  totalValue.textContent = money(total);
  checkoutBtn.textContent = "Pay " + money(total);
}

function openModal(card) {
  currentCard = card;
  quantity = 2;

  modalKicker.textContent =
    card.dataset.languageLabel + " · " + card.dataset.genre;
  modalTitle.textContent = card.dataset.title;
  modalMeta.textContent =
    card.dataset.cinema +
    " · " +
    card.dataset.cert +
    " · " +
    card.dataset.runtime +
    " · " + citySelect.value;

  // Show times come straight from the card's show list
  const times = Array.from(card.querySelectorAll(".shows li")).map((li) =>
    li.textContent.trim()
  );
  showOptions.innerHTML = "";
  times.forEach((time, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = time;
    btn.setAttribute("aria-pressed", index === 0 ? "true" : "false");
    if (index === 0) btn.classList.add("is-active");
    btn.addEventListener("click", () => {
      showOptions
        .querySelectorAll("button")
        .forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-pressed", "false");
        });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      currentShow = time;
    });
    showOptions.appendChild(btn);
  });
  currentShow = times[0] || "";

  tierInputs.forEach((input, i) => (input.checked = i === 0));
  refreshPrices();

  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-close").focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
}

document.querySelectorAll(".open-tickets").forEach((btn) => {
  btn.addEventListener("click", () => openModal(btn.closest(".movie-card")));
});

modal.querySelectorAll("[data-close]").forEach((el) => {
  el.addEventListener("click", closeModal);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.hidden) closeModal();
});

tierInputs.forEach((input) => input.addEventListener("change", refreshPrices));

document.getElementById("qtyMinus").addEventListener("click", () => {
  quantity = Math.max(1, quantity - 1);
  refreshPrices();
});
document.getElementById("qtyPlus").addEventListener("click", () => {
  quantity = Math.min(10, quantity + 1);
  refreshPrices();
});

checkoutBtn.addEventListener("click", () => {
  if (!currentCard) return;
  const total = money(priceFor(selectedTier().value) * quantity);
  const summary = `${quantity} × ${selectedTier().dataset.label} · ${currentCard.dataset.title} · ${currentShow} · ${total}`;
  closeModal();
  showToast("Demo booking: " + summary);
});

/* ---------- Toast ---------- */
let toastTimer;
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4200);
}

/* ---------- Ticker loop ---------- */
const ticker = document.getElementById("tickerTrack");
if (ticker) ticker.innerHTML += ticker.innerHTML;
