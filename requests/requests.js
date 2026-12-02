const owedText = document.getElementById("owedText");
const oweText = document.getElementById("oweText");
const requestsList = document.getElementById("requestsList");
const requestsMsg = document.getElementById("requestsMsg");
let myId = 0;
const requestForm = document.getElementById("requestForm");
const requestAccountSelect = document.getElementById("requestAccount");
const requestCategorySelect = document.getElementById("requestCategory");
const payForm = document.getElementById("payForm");
const paySelect = document.getElementById("payRequest");
const payAccountSelect = document.getElementById("payAccount");

async function loadMe() {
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
        myId = data.id;
        if (data.theme === "dark") {
            document.body.classList.add("dark");
        }
    } catch (err) {
        console.error(err);
    }
}

async function loadRequests() {
    requestsMsg.textContent = "Loading requests...";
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

        if (!res.ok) {
            throw new Error(data.error || "Failed to load");
        }

        requestsMsg.textContent = "";
        owedText.textContent = "Owed to me: " + Number(data.owed_to_me).toFixed(2) + " EGP";
        oweText.textContent = "I owe: " + Number(data.i_owe).toFixed(2) + " EGP";
        requestsList.innerHTML = "";
        paySelect.innerHTML = "";
        if (data.requests.length === 0) {
            requestsMsg.textContent = "No money requests yet.";
            return;
        }

        data.requests.forEach(request => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${esc(request.from_name)}</td>
        <td>${esc(request.to_name)}</td>
        <td>${esc(request.reason)}</td>
        <td>${Number(request.amount).toFixed(2)} EGP</td>
        <td>${Number(request.remaining).toFixed(2)} EGP</td>
        <td>${esc(request.due_date)}</td>
        <td><span class="status ${esc(request.status)}">${esc(request.status)}</span></td>
      `;
            requestsList.appendChild(row);

            const actionCell = document.createElement("td");
            if (request.status === "pending" && request.to_user_id === myId) {
                actionCell.appendChild(makeButton("Accept", request.id, "accept"));
                actionCell.appendChild(makeButton("Decline", request.id, "decline"));
            } else if (request.status === "pending" && request.from_user_id === myId) {
                actionCell.appendChild(makeButton("Cancel", request.id, "cancel"));
            }
            row.appendChild(actionCell);
            if (request.status === "accepted" && request.to_user_id === myId) {
                const option = document.createElement("option");
                option.value = request.id;
                option.textContent = request.from_name + " - " + request.reason + " (" + Number(request.remaining).toFixed(2) + " EGP left)";
                paySelect.appendChild(option);
            }
        });
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        requestsMsg.textContent = msg;
    }
}

function makeButton(text, id, action) {
    const button = document.createElement("button");
    button.textContent = text;
    button.addEventListener("click", () => changeStatus(id, action));
    return button;
}

async function changeStatus(id, action) {
    try {
        const res = await fetch(`${API}/api/v1/money-requests/${id}/${action}`, {
            method: "PUT",
            credentials: "include"
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            loadRequests();
        } else {
            requestsMsg.textContent = data.error || "Could not update request";
        }
    } catch (err) {
        console.error(err);
        requestsMsg.textContent = "Cannot connect to server";
    }
}

async function loadAccountOptions() {
    try {
        const res = await fetch(`${API}/api/v1/accounts`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        data.forEach(account => {
            const option = document.createElement("option");
            option.value = account.id;
            option.textContent = account.name;
            requestAccountSelect.appendChild(option);
            const payOption = document.createElement("option");
            payOption.value = account.id;
            payOption.textContent = account.name;
            payAccountSelect.appendChild(payOption);
        });
    } catch (err) {
        console.error(err);
    }
}

async function loadCategoryOptions() {
    try {
        const res = await fetch(`${API}/api/v1/categories`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        data.forEach(category => {
            if (category.user_id === null && category.type === "expense") {
                const option = document.createElement("option");
                option.value = category.id;
                option.textContent = category.name;
                requestCategorySelect.appendChild(option);
            }
        });
    } catch (err) {
        console.error(err);
    }
}

requestForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const toEmail = document.getElementById("requestEmail").value.trim();
    const amount = Number(document.getElementById("requestAmount").value);
    const reason = document.getElementById("requestReason").value.trim();
    const accountId = Number(requestAccountSelect.value);
    const dueValue = document.getElementById("requestDue").value;
    let categoryId = null;
    let dueDate = null;

    if (requestCategorySelect.value !== "") {
        categoryId = Number(requestCategorySelect.value);
    }

    if (dueValue !== "") {
        dueDate = dueValue;
    }

    const emailErr = document.getElementById("requestEmailErr");
    const amountErr = document.getElementById("requestAmountErr");
    const reasonErr = document.getElementById("requestReasonErr");
    const requestErr = document.getElementById("requestErr");
    let valid = true;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
        emailErr.innerText = "Invalid email";
        valid = false;
    } else emailErr.innerText = "";

    if (amount <= 0) {
        amountErr.innerText = "Amount must be more than 0";
        valid = false;
    } else amountErr.innerText = "";

    if (reason === "") {
        reasonErr.innerText = "Reason is required";
        valid = false;
    } else reasonErr.innerText = "";

    if (!valid) return;

    try {
        const res = await fetch(`${API}/api/v1/money-requests`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                to_email: toEmail,
                amount,
                reason,
                account_id: accountId,
                category_id: categoryId,
                due_date: dueDate
            })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            requestErr.innerText = "";
            document.getElementById("requestEmail").value = "";
            document.getElementById("requestAmount").value = "";
            document.getElementById("requestReason").value = "";
            document.getElementById("requestDue").value = "";
            loadRequests();
        } else {
            requestErr.innerText = data.error || "Could not send request";
        }
    } catch (err) {
        console.error(err);
        requestErr.innerText = "Could not connect to server. Is the backend running?";
    }
});

payForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const requestId = paySelect.value;
  const amount = Number(document.getElementById("payAmount").value);
  const accountId = Number(payAccountSelect.value);
  const paymentDate = document.getElementById("payDate").value;

  const amountErr = document.getElementById("payAmountErr");
  const dateErr = document.getElementById("payDateErr");
  const payErr = document.getElementById("payErr");
  let valid = true;

  if (requestId === "") {
    payErr.innerText = "You have nothing to pay";
    valid = false;
  } else payErr.innerText = "";

  if (amount <= 0) {
    amountErr.innerText = "Amount must be more than 0";
    valid = false;
  } else amountErr.innerText = "";

  if (paymentDate === "") {
    dateErr.innerText = "Date is required";
    valid = false;
  } else dateErr.innerText = "";

  if (!valid) return;

  try {
    const res = await fetch(`${API}/api/v1/money-requests/${requestId}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ amount, account_id: accountId, payment_date: paymentDate })
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      payErr.innerText = "";
      document.getElementById("payAmount").value = "";
      loadRequests();
    } else {
      payErr.innerText = data.error || "Could not pay";
    }
  } catch (err) {
    console.error(err);
    payErr.innerText = "Could not connect to server. Is the backend running?";
  }
});


async function loadPage() {
    await loadMe();
    loadRequests();
    loadAccountOptions();
    loadCategoryOptions();
}

loadPage();