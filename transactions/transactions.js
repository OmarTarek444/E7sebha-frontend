const transactionsList = document.getElementById("transactionsList");
const transactionsMsg = document.getElementById("transactionsMsg");
const transactionForm = document.getElementById("transactionForm");
const accountSelect = document.getElementById("transactionAccount");
const toAccountSelect = document.getElementById("transactionToAccount");
const categorySelect = document.getElementById("transactionCategory");

async function loadAccountOptions() {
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

        data.forEach(account => {
            const option = document.createElement("option");
            option.value = account.id;
            option.textContent = account.name;
            accountSelect.appendChild(option);

            const toOption = document.createElement("option");
            toOption.value = account.id;
            toOption.textContent = account.name;
            toAccountSelect.appendChild(toOption);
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
            const option = document.createElement("option");
            option.value = category.id;
            option.textContent = category.name + " (" + category.type + ")";
            categorySelect.appendChild(option);
        });
    } catch (err) {
        console.error(err);
    }
}

transactionForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const description = document.getElementById("transactionDescription").value.trim();
    const amount = Number(document.getElementById("transactionAmount").value);
    const type = document.getElementById("transactionType").value;
    const transactionDate = document.getElementById("transactionDate").value;
    const accountId = Number(accountSelect.value);
    let toAccountId = null;
    let categoryId = null;

    if (type === "transfer") {
        toAccountId = Number(toAccountSelect.value);
    } else if (categorySelect.value !== "") {
        categoryId = Number(categorySelect.value);
    }

    const descriptionErr = document.getElementById("descriptionErr");
    const amountErr = document.getElementById("amountErr");
    const dateErr = document.getElementById("dateErr");
    const transactionErr = document.getElementById("transactionErr");
    let valid = true;

    if (description === "") {
        descriptionErr.innerText = "Description is required";
        valid = false;
    } else descriptionErr.innerText = "";

    if (amount <= 0) {
        amountErr.innerText = "Amount must be more than 0";
        valid = false;
    } else amountErr.innerText = "";

    if (transactionDate === "") {
        dateErr.innerText = "Date is required";
        valid = false;
    } else dateErr.innerText = "";

    if (!valid) return;

    try {
        const res = await fetch(`${API}/api/v1/transactions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                description,
                amount,
                type,
                transaction_date: transactionDate,
                account_id: accountId,
                to_account_id: toAccountId,
                category_id: categoryId
            })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            transactionErr.innerText = "";
            document.getElementById("transactionDescription").value = "";
            document.getElementById("transactionAmount").value = "";
            loadTransactions();
        } else {
            transactionErr.innerText = data.error || "Could not add transaction";
        }
    } catch (err) {
        console.error(err);
        transactionErr.innerText = "Could not connect to server. Is the backend running?";
    }
});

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

async function loadTransactions() {
    transactionsMsg.textContent = "Loading transactions...";
    try {
        const res = await fetch(`${API}/api/v1/transactions`, {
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

        transactionsMsg.textContent = "";
        transactionsList.innerHTML = "";
        if (data.length === 0) {
            transactionsMsg.textContent = "No transactions yet.";
            return;
        }
        data.forEach(transaction => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${esc(transaction.transaction_date)}</td>
        <td>${esc(transaction.description)}</td>
        <td>${esc(transaction.type)}</td>
        <td>${Number(transaction.amount).toFixed(2)} EGP</td>
      `;
            transactionsList.appendChild(row);
            const deleteCell = document.createElement("td");
            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", () => deleteTransaction(transaction.id));
            deleteCell.appendChild(deleteBtn);
            row.appendChild(deleteCell);
        });
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        transactionsMsg.textContent = msg;
    }
}

async function deleteTransaction(id) {
    try {
        const res = await fetch(`${API}/api/v1/transactions/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            loadTransactions();
        } else {
            transactionsMsg.textContent = data.error || "Could not delete transaction";
        }
    } catch (err) {
        console.error(err);
        transactionsMsg.textContent = "Cannot connect to server";
    }
}

loadTheme();
loadTransactions();
loadAccountOptions();
loadCategoryOptions();