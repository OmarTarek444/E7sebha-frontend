const goalsList = document.getElementById("goalsList");
const goalForm = document.getElementById("goalForm");
const contributionForm = document.getElementById("contributionForm");
const goalSelect = document.getElementById("contributionGoal");

async function loadTheme() {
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
    if (data.theme === "dark") {
      document.body.classList.add("dark");
    }
  } catch (err) {
    console.error(err);
  }
}

async function loadGoals() {
  goalsList.innerHTML = '<div class="spinner"></div>';
  try {
    const res = await fetch(`${API}/api/v1/savings-goals`, {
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

    goalsList.innerHTML = "";
    goalSelect.innerHTML = "";

    if (data.length === 0) {
      goalsList.innerHTML = '<p class="placeholder">No savings goals yet.</p>';
      return;
    }

    data.forEach(goal => {
      let status = Number(goal.remaining).toFixed(2) + " EGP left";
      if (goal.is_reached) {
        status = "Goal reached";
      }

      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h3>${esc(goal.name)}</h3>
        <p>Target: ${Number(goal.target_amount).toFixed(2)} EGP</p>
        <p>Saved: ${Number(goal.saved).toFixed(2)} EGP</p>
        <p class="balance">${status}</p>
      `;
      goalsList.appendChild(card);

      const option = document.createElement("option");
      option.value = goal.id;
      option.textContent = goal.name;
      goalSelect.appendChild(option);
    });
  } catch (error) {
    const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
    goalsList.innerHTML = `<p class="error">${esc(msg)}</p>`;
  }
}

goalForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("goalName").value.trim();
  const targetAmount = Number(document.getElementById("goalTarget").value);

  const nameErr = document.getElementById("goalNameErr");
  const targetErr = document.getElementById("goalTargetErr");
  const goalErr = document.getElementById("goalErr");
  let valid = true;

  if (name === "") {
    nameErr.innerText = "Name is required";
    valid = false;
  } else nameErr.innerText = "";

  if (targetAmount <= 0) {
    targetErr.innerText = "Target must be more than 0";
    valid = false;
  } else targetErr.innerText = "";

  if (!valid) return;

  try {
    const res = await fetch(`${API}/api/v1/savings-goals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, target_amount: targetAmount })
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      goalErr.innerText = "";
      document.getElementById("goalName").value = "";
      document.getElementById("goalTarget").value = "";
      loadGoals();
    } else {
      goalErr.innerText = data.error || "Could not add goal";
    }
  } catch (err) {
    console.error(err);
    goalErr.innerText = "Could not connect to server. Is the backend running?";
  }
});

contributionForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const goalId = goalSelect.value;
  const amount = Number(document.getElementById("contributionAmount").value);

  const amountErr = document.getElementById("contributionAmountErr");
  const contributionErr = document.getElementById("contributionErr");
  let valid = true;

  if (goalId === "") {
    contributionErr.innerText = "Add a goal first";
    valid = false;
  } else contributionErr.innerText = "";

  if (amount <= 0) {
    amountErr.innerText = "Amount must be more than 0";
    valid = false;
  } else amountErr.innerText = "";

  if (!valid) return;

  try {
    const res = await fetch(`${API}/api/v1/savings-goals/${goalId}/contributions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ amount })
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      contributionErr.innerText = "";
      document.getElementById("contributionAmount").value = "";
      loadGoals();
    } else {
      contributionErr.innerText = data.error || "Could not add money";
    }
  } catch (err) {
    console.error(err);
    contributionErr.innerText = "Could not connect to server. Is the backend running?";
  }
});

loadTheme();
loadGoals();