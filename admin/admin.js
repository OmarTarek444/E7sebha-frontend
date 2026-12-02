const statsText = document.getElementById("statsText");
const usersList = document.getElementById("usersList");
const usersMsg = document.getElementById("usersMsg");
const logsList = document.getElementById("logsList");
const logsMsg = document.getElementById("logsMsg");
let myId = 0;
const sellerList = document.getElementById("sellerList");
const sellerMsg = document.getElementById("sellerMsg");
const plansList = document.getElementById("plansList");
const plansMsg = document.getElementById("plansMsg");
const planForm = document.getElementById("planForm");
const categoriesList = document.getElementById("categoriesList");
const categoriesMsg = document.getElementById("categoriesMsg");
const categoryForm = document.getElementById("categoryForm");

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

async function loadStats() {
    try {
        const res = await fetch(`${API}/api/v1/admin/stats`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || "Failed to load");
        }

        statsText.textContent = "Users: " + data.users + " | Accounts: " + data.accounts + " | Transactions: " + data.transactions;
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        statsText.textContent = msg;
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
            throw new Error(data.error || "Failed to load");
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
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        usersMsg.textContent = msg;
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
            throw new Error(data.error || "Failed to load");
        }

        logsMsg.textContent = "";
        logsList.innerHTML = "";

        data.forEach(log => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${esc(log.created_at)}</td>
        <td>${esc(log.email)}</td>
        <td>${esc(log.event)}</td>
        <td><span class="status ${esc(log.status)}">${esc(log.status)}</span></td>
        <td>${esc(log.ip_address)}</td>
      `;
            logsList.appendChild(row);
        });
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        logsMsg.textContent = msg;
    }
}

function makeButton(text, url, msg, reload) {
    const button = document.createElement("button");
    button.textContent = text;
    button.addEventListener("click", () => sendPut(url, msg, reload));
    return button;
}

async function sendPut(url, msg, reload) {
    try {
        const res = await fetch(url, {
            method: "PUT",
            credentials: "include"
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            reload();
        } else {
            msg.textContent = data.error || "Could not update";
        }
    } catch (err) {
        console.error(err);
        msg.textContent = "Cannot connect to server";
    }
}

async function loadSellerRequests() {
    sellerMsg.textContent = "Loading seller requests...";
    try {
        const res = await fetch(`${API}/api/v1/admin/seller-requests`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || "Failed to load");
        }

        sellerMsg.textContent = "";
        sellerList.innerHTML = "";
        if (data.length === 0) {
            sellerMsg.textContent = "No seller requests yet.";
            return;
        }

        data.forEach(request => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${esc(request.name)}</td>
        <td>${esc(request.email)}</td>
        <td>${esc(request.role)}</td>
        <td><span class="status ${esc(request.status)}">${esc(request.status)}</span></td>
      `;
            sellerList.appendChild(row);

            const actionCell = document.createElement("td");
            if (request.status === "pending") {
                actionCell.appendChild(makeButton("Approve", `${API}/api/v1/admin/seller-requests/${request.id}/approve`, sellerMsg, loadSellerRequests));
                actionCell.appendChild(makeButton("Reject", `${API}/api/v1/admin/seller-requests/${request.id}/reject`, sellerMsg, loadSellerRequests));
            }
            row.appendChild(actionCell);
        });
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        sellerMsg.textContent = msg;
    }
}

async function loadPlans() {
    plansMsg.textContent = "Loading plans...";
    try {
        const res = await fetch(`${API}/api/v1/admin/payment-plans`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || "Failed to load");
        }

        plansMsg.textContent = "";
        plansList.innerHTML = "";
        if (data.length === 0) {
            plansMsg.textContent = "No payment plans yet.";
            return;
        }

        data.forEach(plan => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${esc(plan.name)}</td>
        <td>${esc(plan.months)}</td>
        <td><span class="status ${esc(plan.status)}">${esc(plan.status)}</span></td>
      `;
            plansList.appendChild(row);

            const actionCell = document.createElement("td");
            if (plan.status === "active") {
                actionCell.appendChild(makeButton("Deactivate", `${API}/api/v1/admin/payment-plans/${plan.id}/deactivate`, plansMsg, loadPlans));
            } else {
                actionCell.appendChild(makeButton("Activate", `${API}/api/v1/admin/payment-plans/${plan.id}/activate`, plansMsg, loadPlans));
            }
            row.appendChild(actionCell);
        });
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        plansMsg.textContent = msg;
    }
}

planForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("planName").value.trim();
    const months = Number(document.getElementById("planMonths").value);

    const nameErr = document.getElementById("planNameErr");
    const monthsErr = document.getElementById("planMonthsErr");
    const planErr = document.getElementById("planErr");
    let valid = true;

    if (name === "") {
        nameErr.innerText = "Name is required";
        valid = false;
    } else nameErr.innerText = "";

    if (months < 1 || months > 120) {
        monthsErr.innerText = "Months must be from 1 to 120";
        valid = false;
    } else monthsErr.innerText = "";

    if (!valid) return;

    try {
        const res = await fetch(`${API}/api/v1/admin/payment-plans`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ name, months })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            planErr.innerText = "";
            document.getElementById("planName").value = "";
            document.getElementById("planMonths").value = "";
            loadPlans();
        } else {
            planErr.innerText = data.error || "Could not add plan";
        }
    } catch (err) {
        console.error(err);
        planErr.innerText = "Could not connect to server. Is the backend running?";
    }
});

async function loadCategories() {
    categoriesMsg.textContent = "Loading categories...";
    try {
        const res = await fetch(`${API}/api/v1/categories`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();
        categoriesMsg.textContent = "";
        categoriesList.innerHTML = "";

        data.forEach(category => {
            if (category.user_id === null) {
                const row = document.createElement("tr");
                row.innerHTML = `
          <td>${esc(category.name)}</td>
          <td>${esc(category.type)}</td>
        `;
                categoriesList.appendChild(row);

                const actionCell = document.createElement("td");
                const deleteBtn = document.createElement("button");
                deleteBtn.textContent = "Delete";
                deleteBtn.addEventListener("click", () => deleteCategory(category.id));
                actionCell.appendChild(deleteBtn);
                row.appendChild(actionCell);
            }
        });
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        categoriesMsg.textContent = msg;
    }
}

async function deleteCategory(id) {
    try {
        const res = await fetch(`${API}/api/v1/admin/categories/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            loadCategories();
        } else {
            categoriesMsg.textContent = data.error || "Could not delete category";
        }
    } catch (err) {
        console.error(err);
        categoriesMsg.textContent = "Cannot connect to server";
    }
}

categoryForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("categoryName").value.trim();
    const type = document.getElementById("categoryType").value;

    const nameErr = document.getElementById("categoryNameErr");
    const categoryErr = document.getElementById("categoryErr");

    if (name === "") {
        nameErr.innerText = "Name is required";
        return;
    } else nameErr.innerText = "";

    try {
        const res = await fetch(`${API}/api/v1/admin/categories`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ name, type })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            categoryErr.innerText = "";
            document.getElementById("categoryName").value = "";
            loadCategories();
        } else {
            categoryErr.innerText = data.error || "Could not add category";
        }
    } catch (err) {
        console.error(err);
        categoryErr.innerText = "Could not connect to server. Is the backend running?";
    }
});

async function loadPage() {
    await loadMe();
    loadStats();
    loadUsers();
    loadLogs();
    loadSellerRequests();
    loadPlans();
    loadCategories();
}

loadPage();