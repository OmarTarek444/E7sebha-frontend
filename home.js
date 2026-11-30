const welcomeText = document.getElementById("welcomeText");
const roleText = document.getElementById("roleText");
const logoutBtn = document.getElementById("logoutBtn");
const accountsList = document.getElementById("accountsList");

async function loadUser() {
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
    welcomeText.textContent = "Welcome " + data.name;
    roleText.textContent = data.email + " (" + data.role + ")";
  } catch (err) {
    welcomeText.textContent = "Cannot connect to server";
  }
}

async function loadAccounts() {
  accountsList.innerHTML = '<p class="placeholder">Loading accounts...</p>';
  try {
    const res = await fetch(`${API}/api/v1/accounts`, {
      method: "GET",
      credentials: "include"
    });

    if (res.status === 401) {
      window.location.href = "login.html";
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      accountsList.innerHTML = `<p class="error">${esc(data.error)}</p>`;
      return;
    }

    accountsList.innerHTML = "";

    data.forEach(account => {
      const card = document.createElement("div");
      card.className = "account-card";
      card.innerHTML = `
        <h3>${esc(account.name)}</h3>
        <p>Type: ${esc(account.type)}</p>
        <p>Opening balance: ${esc(account.opening_balance)} EGP</p>
        <p class="balance">${esc(account.balance)} EGP</p>
      `;
      accountsList.appendChild(card);
    });
  } catch (err) {
    accountsList.innerHTML = '<p class="error">Cannot connect to server</p>';
  }
}

logoutBtn.addEventListener("click", async () => {
  await fetch(`${API}/api/v1/auth/logout`, { method: "POST", credentials: "include" });
  window.location.href = "login.html";
});

loadUser();
loadAccounts();