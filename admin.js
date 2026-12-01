const statsText = document.getElementById("statsText");
const usersList = document.getElementById("usersList");
const usersMsg = document.getElementById("usersMsg");
const logsList = document.getElementById("logsList");
const logsMsg = document.getElementById("logsMsg");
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

async function loadStats() {
    try {
        const res = await fetch(`${API}/api/v1/admin/stats`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (!res.ok) {
            statsText.textContent = data.error;
            return;
        }

        statsText.textContent = "Users: " + data.users + " | Accounts: " + data.accounts + " | Transactions: " + data.transactions;
    } catch (err) {
        statsText.textContent = "Cannot connect to server";
    }
}

async function loadUsers() {
    usersMsg.textContent = "Loading users...";
    try {
        const res = await fetch(`${API}/api/v1/admin/users`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (!res.ok) {
            usersMsg.textContent = data.error;
            return;
        }

        usersMsg.textContent = "";
        usersList.innerHTML = "";

        data.forEach(user => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${esc(user.id)}</td>
        <td>${esc(user.name)}</td>
        <td>${esc(user.email)}</td>
        <td>${esc(user.role)}</td>
      `;
            usersList.appendChild(row);

            const actionCell = document.createElement("td");
            if (user.id !== myId) {
                const deleteBtn = document.createElement("button");
                deleteBtn.textContent = "Delete";
                deleteBtn.addEventListener("click", () => deleteUser(user.id));
                actionCell.appendChild(deleteBtn);
            }
            row.appendChild(actionCell);
        });
    } catch (err) {
        usersMsg.textContent = "Cannot connect to server";
    }
}

async function deleteUser(id) {
    try {
        const res = await fetch(`${API}/api/v1/admin/users/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            loadUsers();
            loadStats();
        } else {
            usersMsg.textContent = data.error || "Could not delete user";
        }
    } catch (err) {
        console.error(err);
        usersMsg.textContent = "Cannot connect to server";
    }
}

async function loadLogs() {
    logsMsg.textContent = "Loading logs...";
    try {
        const res = await fetch(`${API}/api/v1/admin/logs`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (!res.ok) {
            logsMsg.textContent = data.error;
            return;
        }

        logsMsg.textContent = "";
        logsList.innerHTML = "";

        data.forEach(log => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${esc(log.created_at)}</td>
        <td>${esc(log.email)}</td>
        <td>${esc(log.event)}</td>
        <td>${esc(log.status)}</td>
        <td>${esc(log.ip_address)}</td>
      `;
            logsList.appendChild(row);
        });
    } catch (err) {
        logsMsg.textContent = "Cannot connect to server";
    }
}

async function loadPage() {
    await loadMe();
    loadStats();
    loadUsers();
    loadLogs();
}

loadPage();