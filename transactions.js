const transactionsList = document.getElementById("transactionsList");
const transactionsMsg = document.getElementById("transactionsMsg");

async function loadTheme() {
  try {
    const res = await fetch(`${API}/api/v1/profile`, {
      method: "GET",
      credentials: "include"
    });

    if (res.status === 401) {
      window.location.href = "login.html";
      return;
    }

    const data = await res.json();
    if (data.theme === "dark") {
      document.body.classList.add("dark");
    }
  } catch (err) {
    console.error(err);
  }
}

async function loadTransactions() {
  transactionsMsg.textContent = "Loading transactions...";
  try {
    const res = await fetch(`${API}/api/v1/transactions`, {
      method: "GET",
      credentials: "include"
    });

    if (res.status === 401) {
      window.location.href = "login.html";
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      transactionsMsg.textContent = data.error;
      return;
    }

    transactionsMsg.textContent = "";
    transactionsList.innerHTML = "";

    data.forEach(transaction => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${esc(transaction.transaction_date)}</td>
        <td>${esc(transaction.description)}</td>
        <td>${esc(transaction.type)}</td>
        <td>${esc(transaction.amount)} EGP</td>
      `;
      transactionsList.appendChild(row);
    });
  } catch (err) {
    transactionsMsg.textContent = "Cannot connect to server";
  }
}

loadTheme();
loadTransactions();