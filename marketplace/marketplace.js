const listingsList = document.getElementById("listingsList");
let myId = 0;
let myRole = "";
let listings = [];
const buyForm = document.getElementById("buyForm");
const buyListingSelect = document.getElementById("buyListing");
const buyPlanSelect = document.getElementById("buyPlan");
const buyAccountSelect = document.getElementById("buyAccount");
const purchasesList = document.getElementById("purchasesList");
const purchasesMsg = document.getElementById("purchasesMsg");
const installmentForm = document.getElementById("installmentForm");
const installmentSelect = document.getElementById("installmentPurchase");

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
        myRole = data.role;
        if (data.theme === "dark") {
            document.body.classList.add("dark");
        }
    } catch (err) {
        console.error(err);
    }
}

async function loadListings() {
    listingsList.innerHTML = '<div class="spinner"></div>';
    try {
        const res = await fetch(`${API}/api/v1/listings`, {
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
        listings = data;
        buyListingSelect.innerHTML = "";
        buyPlanSelect.innerHTML = "";
        if (data.length === 0) {
            listingsList.innerHTML = '<p class="placeholder">No items for sale yet.</p>';
            return;
        }

        listingsList.innerHTML = "";

        data.forEach(listing => {
            let plansText = "";
            listing.plans.forEach(plan => {
                plansText = plansText + plan.name + " (" + plan.months + " months) ";
            });

            const card = document.createElement("div");
            card.className = "card";
            card.innerHTML = `
        <h3>${esc(listing.title)}</h3>
        <p>Seller: ${esc(listing.seller_name)}</p>
        <p>${esc(listing.description)}</p>
        <p>Plans: ${esc(plansText)}</p>
        <p class="balance">${Number(listing.price).toFixed(2)} EGP</p>
      `;
            listingsList.appendChild(card);

            if (myRole === "admin") {
                const removeBtn = document.createElement("button");
                removeBtn.textContent = "Remove";
                removeBtn.addEventListener("click", () => removeListing(listing.id));
                card.appendChild(removeBtn);
            }

            if (listing.seller_id !== myId) {
                const option = document.createElement("option");
                option.value = listing.id;
                option.textContent = listing.title + " - " + Number(listing.price).toFixed(2) + " EGP";
                buyListingSelect.appendChild(option);
            }
        });
        fillPlans();
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        listingsList.innerHTML = `<p class="error">${esc(msg)}</p>`;
    }
}

async function removeListing(id) {
    try {
        const res = await fetch(`${API}/api/v1/admin/listings/${id}/remove`, {
            method: "PUT",
            credentials: "include"
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            loadListings();
        } else {
            listingsList.innerHTML = `<p class="error">${esc(data.error || "Could not remove item")}</p>`;
        }
    } catch (err) {
        console.error(err);
        listingsList.innerHTML = '<p class="error">Cannot connect to server</p>';
    }
}

function fillPlans() {
    buyPlanSelect.innerHTML = "";
    listings.forEach(listing => {
        if (listing.id === Number(buyListingSelect.value)) {
            listing.plans.forEach(plan => {
                const option = document.createElement("option");
                option.value = plan.id;
                option.textContent = plan.name + " (" + plan.months + " months)";
                buyPlanSelect.appendChild(option);
            });
        }
    });
}

buyListingSelect.addEventListener("change", fillPlans);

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
            buyAccountSelect.appendChild(option);
        });
    } catch (err) {
        console.error(err);
    }
}

buyForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const buyMsg = document.getElementById("buyMsg");
    const buyErr = document.getElementById("buyErr");
    buyMsg.textContent = "";

    if (buyListingSelect.value === "") {
        buyErr.innerText = "There is nothing to buy";
        return;
    } else buyErr.innerText = "";

    try {
        const res = await fetch(`${API}/api/v1/purchases`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
                listing_id: Number(buyListingSelect.value),
                plan_id: Number(buyPlanSelect.value),
                account_id: Number(buyAccountSelect.value)
            })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            buyMsg.textContent = "Bought! Pay it monthly from My Purchases below.";
            loadListings();
            loadPurchases();
        } else {
            buyErr.innerText = data.error || "Could not buy item";
        }
    } catch (err) {
        console.error(err);
        buyErr.innerText = "Could not connect to server. Is the backend running?";
    }
});

async function loadPurchases() {
    purchasesMsg.textContent = "Loading purchases...";
    try {
        const res = await fetch(`${API}/api/v1/purchases`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || "Failed to load");
        }

        purchasesMsg.textContent = "";
        purchasesList.innerHTML = "";
        installmentSelect.innerHTML = "";

        if (data.length === 0) {
            purchasesMsg.textContent = "No purchases yet.";
            return;
        }

        data.forEach(purchase => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${esc(purchase.title)}</td>
        <td>${esc(purchase.seller_name)}</td>
        <td>${esc(purchase.plan_name)}</td>
        <td>${Number(purchase.monthly_amount).toFixed(2)} EGP</td>
        <td>${Number(purchase.paid).toFixed(2)} EGP</td>
        <td>${Number(purchase.remaining).toFixed(2)} EGP</td>
        <td>${esc(purchase.payments_left)}</td>
        <td><span class="status ${esc(purchase.status)}">${esc(purchase.status)}</span></td>
      `;
            purchasesList.appendChild(row);

            if (purchase.payments_left > 0) {
                const option = document.createElement("option");
                option.value = purchase.id;
                option.textContent = purchase.title + " (" + Number(purchase.remaining).toFixed(2) + " EGP left)";
                installmentSelect.appendChild(option);
            }
        });
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        purchasesMsg.textContent = msg;
    }
}

installmentForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const purchaseId = installmentSelect.value;
    const paymentDate = document.getElementById("installmentDate").value;
    const dateErr = document.getElementById("installmentDateErr");
    const installmentErr = document.getElementById("installmentErr");
    let valid = true;

    if (purchaseId === "") {
        installmentErr.innerText = "You have nothing to pay";
        valid = false;
    } else installmentErr.innerText = "";

    if (paymentDate === "") {
        dateErr.innerText = "Date is required";
        valid = false;
    } else dateErr.innerText = "";

    if (!valid) return;

    try {
        const res = await fetch(`${API}/api/v1/purchases/${purchaseId}/payments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ payment_date: paymentDate })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            loadPurchases();
        } else {
            installmentErr.innerText = data.error || "Could not pay";
        }
    } catch (err) {
        console.error(err);
        installmentErr.innerText = "Could not connect to server. Is the backend running?";
    }
});

async function loadPage() {
    await loadMe();
    loadListings();
    loadAccountOptions();
    loadPurchases();
}

loadPage();