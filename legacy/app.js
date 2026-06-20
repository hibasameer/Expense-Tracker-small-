// ===================================================================
// Expense Tracker — vanilla JavaScript
//
// Read this file top to bottom. It's organized as:
//   1. State        — the data the app remembers
//   2. Elements     — references to the HTML we'll update
//   3. Helpers      — small reusable functions (formatting, saving)
//   4. Core logic   — add, delete, render, update totals
//   5. Events       — wiring the UI to the logic
//   6. Startup      — run once when the page loads
// ===================================================================

// ---- 1. STATE ----------------------------------------------------
// Every transaction is a plain object: { id, description, amount, category }
// A positive amount is income; a negative amount is an expense.
// We keep them all in one array — that array IS the app's data.
let transactions = [];

// ---- 2. ELEMENTS -------------------------------------------------
// Grab the HTML elements once so we don't search the page repeatedly.
const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const filterSelect = document.getElementById("filter");

const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");

const listEl = document.getElementById("transaction-list");
const emptyStateEl = document.getElementById("empty-state");

// ---- 3. HELPERS --------------------------------------------------

// Turn a number like -25.5 into a tidy "-$25.50" string.
function formatCurrency(value) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

// Save the current transactions array to the browser so it survives a refresh.
// localStorage only stores strings, so we convert to/from JSON.
function save() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Load saved transactions on startup (or start empty if there are none).
function load() {
  const stored = localStorage.getItem("transactions");
  transactions = stored ? JSON.parse(stored) : [];
}

// A simple unique id for each transaction. Date.now() returns milliseconds,
// which is plenty unique for a single-user app like this.
function makeId() {
  return Date.now();
}

// ---- 4. CORE LOGIC -----------------------------------------------

// Recalculate the totals from the transactions array and update the summary.
function updateTotals() {
  const amounts = transactions.map((t) => t.amount);

  const balance = amounts.reduce((sum, n) => sum + n, 0);
  const income = amounts
    .filter((n) => n > 0)
    .reduce((sum, n) => sum + n, 0);
  const expense = amounts
    .filter((n) => n < 0)
    .reduce((sum, n) => sum + n, 0);

  balanceEl.textContent = formatCurrency(balance);
  incomeEl.textContent = formatCurrency(income);
  expenseEl.textContent = formatCurrency(expense); // already negative
}

// Build one <li> for a single transaction and return it.
function createListItem(transaction) {
  const isIncome = transaction.amount > 0;

  const li = document.createElement("li");
  li.className = `item ${isIncome ? "income" : "expense"}`;

  li.innerHTML = `
    <div class="item-info">
      <span class="item-desc">${transaction.description}</span>
      <span class="item-meta">${transaction.category}</span>
    </div>
    <div class="item-right">
      <span class="item-amount">${formatCurrency(transaction.amount)}</span>
      <button class="delete-btn" aria-label="Delete">&times;</button>
    </div>
  `;

  // Wire up this row's delete button to remove this specific transaction.
  li.querySelector(".delete-btn").addEventListener("click", () => {
    deleteTransaction(transaction.id);
  });

  return li;
}

// Draw the whole list from scratch, respecting the current category filter.
function render() {
  const filter = filterSelect.value;

  // Decide which transactions to show.
  const visible =
    filter === "All"
      ? transactions
      : transactions.filter((t) => t.category === filter);

  // Clear the list, then rebuild it.
  listEl.innerHTML = "";
  visible.forEach((t) => listEl.appendChild(createListItem(t)));

  // Show the "no transactions" message only when the list is empty.
  emptyStateEl.style.display = visible.length === 0 ? "block" : "none";

  // Totals always reflect ALL transactions, not just the filtered view.
  updateTotals();
}

// Add a new transaction from the form values.
function addTransaction(description, amount, category) {
  transactions.push({
    id: makeId(),
    description,
    amount,
    category,
  });
  save();
  render();
}

// Remove a transaction by its id.
function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  save();
  render();
}

// ---- 5. EVENTS ---------------------------------------------------

// When the form is submitted, read the inputs and add a transaction.
form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  const description = descriptionInput.value.trim();
  const amount = parseFloat(amountInput.value);

  // Basic validation: need a description and a real number.
  if (!description || Number.isNaN(amount)) {
    return;
  }

  addTransaction(description, amount, categoryInput.value);

  // Reset the form for the next entry.
  form.reset();
  descriptionInput.focus();
});

// Re-render whenever the filter changes.
filterSelect.addEventListener("change", render);

// ---- 6. STARTUP --------------------------------------------------
load();
render();
