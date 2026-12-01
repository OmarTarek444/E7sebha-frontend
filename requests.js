const owedText = document.getElementById("owedText");
const oweText = document.getElementById("oweText");
const requestsList = document.getElementById("requestsList");
const requestsMsg = document.getElementById("requestsMsg");
let myId = 0;

async function loadMe() {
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
      window.location.href = "login.html";
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      requestsMsg.textContent = data.error;
      return;
    }

    requestsMsg.textContent = "";
    owedText.textContent = "Owed to me: " + data.owed_to_me + " EGP";
    oweText.textContent = "I owe: " + data.i_owe + " EGP";
    requestsList.innerHTML = "";

    data.requests.forEach(request => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${esc(request.from_name)}</td>
        <td>${esc(request.to_name)}</td>
        <td>${esc(request.reason)}</td>
        <td>${esc(request.amount)} EGP</td>
        <td>${esc(request.remaining)} EGP</td>
        <td>${esc(request.due_date)}</td>
        <td>${esc(request.status)}</td>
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
    });
  } catch (err) {
    requestsMsg.textContent = "Cannot connect to server";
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

async function loadPage() {
  await loadMe();
  loadRequests();
}

loadPage();