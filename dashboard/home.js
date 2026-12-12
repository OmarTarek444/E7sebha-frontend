const welcomeText = document.getElementById("welcomeText");
const roleText = document.getElementById("roleText");
const logoutBtn = document.getElementById("logoutBtn");
const accountsList = document.getElementById("accountsList");
const totalText = document.getElementById("totalText");
const owedText = document.getElementById("owedText");
const oweText = document.getElementById("oweText");
const accountForm = document.getElementById("accountForm");
const themeBtn = document.getElementById("themeBtn");
let theme = "light";
const adminLink = document.getElementById("adminLink");
const countdownText = document.getElementById("countdownText");

async function loadUser() {
  try {
    const res = await fetch(`${API}/api/v1/profile`, {
      method: "GET",
      credentials: "include"
    });

    if (res.status === 401) {
      window.location.href = "../auth/login.html";
      return;
    }

    const data = await res.json();
    welcomeText.textContent = "Welcome " + data.name;
    roleText.textContent = data.email + " (" + data.role + ")";
    if (data.role === "admin") {
      adminLink.style.display = "inline-block";
    }
    if (data.theme === "dark") {
      theme = "dark";
      document.body.classList.add("dark");
    }
  } catch (err) {
    welcomeText.textContent = "Cannot connect to server";
  }
}

async function loadAccounts() {
  accountsList.innerHTML = '<div class="spinner"></div>';
  try {
    const res = await fetch(`${API}/api/v1/accounts`, {
      method: "GET",
      credentials: "include"
    });

    if (res.status === 401) {
      window.location.href = "../auth/login.html";
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Failed to load");
    }

    if (data.length === 0) {
      accountsList.innerHTML = '<p class="placeholder">No accounts yet.</p>';
      return;
    }

    accountsList.innerHTML = "";

    data.forEach(account => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h3>${esc(account.name)}</h3>
        <p>Type: ${esc(account.type)}</p>
        <p>Opening balance: ${Number(account.opening_balance).toFixed(2)} EGP</p>
        <p class="balance">${Number(account.balance).toFixed(2)} EGP</p>
      `;
      accountsList.appendChild(card);
    });
  } catch (error) {
    const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
    accountsList.innerHTML = `<p class="error">${esc(msg)}</p>`;
  }
}

async function loadTotal() {
  try {
    const res = await fetch(`${API}/api/v1/reports`, {
      method: "GET",
      credentials: "include"
    });

    if (res.status === 401) {
      window.location.href = "../auth/login.html";
      return;
    }

    const data = await res.json();
    totalText.textContent = Number(data.total_expenses).toFixed(2) + " EGP";
  } catch (err) {
    totalText.textContent = "";
  }
}

async function loadOwed() {
  try {
    const res = await fetch(`${API}/api/v1/money-requests`, {
      method: "GET",
      credentials: "include"
    });

    if (res.status === 401) {
      window.location.href = "../auth/login.html";
      return;
    }

    const data = await res.json();
    owedText.textContent = Number(data.owed_to_me).toFixed(2) + " EGP";
    oweText.textContent = Number(data.i_owe).toFixed(2) + " EGP";
  } catch (err) {
    owedText.textContent = "";
    oweText.textContent = "";
  }
}

accountForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("accountName").value.trim();
  const type = document.getElementById("accountType").value;
  const openingBalance = Number(document.getElementById("accountBalance").value);

  const nameErr = document.getElementById("accountNameErr");
  const balanceErr = document.getElementById("accountBalanceErr");
  let valid = true;

  if (name === "") {
    nameErr.innerText = "Name is required";
    valid = false;
  } else nameErr.innerText = "";

  if (!valid) return;

  try {
    const res = await fetch(`${API}/api/v1/accounts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, type, opening_balance: openingBalance })
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      balanceErr.innerText = "";
      document.getElementById("accountName").value = "";
      document.getElementById("accountBalance").value = "0";
      loadAccounts();
    } else {
      balanceErr.innerText = data.error || "Could not add account";
    }
  } catch (err) {
    console.error(err);
    balanceErr.innerText = "Could not connect to server. Is the backend running?";
  }
});

themeBtn.addEventListener("click", async () => {
  document.body.classList.toggle("dark");

  if (theme === "light") {
    theme = "dark";
  } else {
    theme = "light";
  }

  try {
    await fetch(`${API}/api/v1/profile/preferences`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ theme })
    });
  } catch (err) {
    console.error(err);
  }
});

logoutBtn.addEventListener("click", async () => {
  await fetch(`${API}/api/v1/auth/logout`, { method: "POST", credentials: "include" });
  window.location.href = "../auth/login.html";
});

async function loadCountdown() {
  try {
    const res = await fetch(`${API}/api/v1/countdown`, {
      method: "GET",
      credentials: "include"
    });

    if (res.status === 401) {
      window.location.href = "../auth/login.html";
      return;
    }

    const data = await res.json();

    if (data.released) {
      countdownText.innerText = "Out now in theaters!";
      return;
    }

    countdownText.innerText = data.days + "d " + data.hours + "h " + data.minutes + "m " + data.seconds + "s";
  } catch (err) {
    console.error(err);
    countdownText.innerText = "Could not connect to server. Is the backend running?";
  }
}

loadUser();
loadAccounts();
loadTotal();
loadOwed();
loadCountdown();
setInterval(loadCountdown, 1000);