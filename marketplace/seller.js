const requestSection = document.getElementById("requestSection");
const postSection = document.getElementById("postSection");
const requestBtn = document.getElementById("requestBtn");
const requestMsg = document.getElementById("requestMsg");
const listingForm = document.getElementById("listingForm");
const accountSelect = document.getElementById("listingAccount");
const planSelect1 = document.getElementById("listingPlan1");
const planSelect2 = document.getElementById("listingPlan2");
const listingsSection = document.getElementById("listingsSection");
const salesSection = document.getElementById("salesSection");
const myListingsList = document.getElementById("myListingsList");
const myListingsMsg = document.getElementById("myListingsMsg");
const salesList = document.getElementById("salesList");
const salesMsg = document.getElementById("salesMsg");
let myRole = "";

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
        myRole = data.role;
        if (data.theme === "dark") {
            document.body.classList.add("dark");
        }
    } catch (err) {
        console.error(err);
    }
}

async function loadMyRequests() {
    try {
        const res = await fetch(`${API}/api/v1/seller-requests`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (data.length === 0) {
            requestMsg.textContent = "You have not sent a request yet.";
            return;
        }

        let statusText = "";
        data.forEach(request => {
            statusText = statusText + request.status + " ";
        });
        requestMsg.textContent = "Your requests: " + statusText;
    } catch (err) {
        console.error(err);
    }
}

requestBtn.addEventListener("click", async () => {
    const requestErr = document.getElementById("requestErr");
    try {
        const res = await fetch(`${API}/api/v1/seller-requests`, {
            method: "POST",
            credentials: "include"
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            requestErr.innerText = "";
            loadMyRequests();
        } else {
            requestErr.innerText = data.error || "Could not send request";
        }
    } catch (err) {
        console.error(err);
        requestErr.innerText = "Could not connect to server. Is the backend running?";
    }
});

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
            accountSelect.appendChild(option);
        });
    } catch (err) {
        console.error(err);
    }
}

async function loadPlanOptions() {
    try {
        const res = await fetch(`${API}/api/v1/payment-plans`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        data.forEach(plan => {
            const option = document.createElement("option");
            option.value = plan.id;
            option.textContent = plan.name + " (" + plan.months + " months)";
            planSelect1.appendChild(option);

            const option2 = document.createElement("option");
            option2.value = plan.id;
            option2.textContent = plan.name + " (" + plan.months + " months)";
            planSelect2.appendChild(option2);
        });
    } catch (err) {
        console.error(err);
    }
}

listingForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("listingTitle").value.trim();
    const description = document.getElementById("listingDescription").value.trim();
    const price = Number(document.getElementById("listingPrice").value);
    const accountId = Number(accountSelect.value);

    const titleErr = document.getElementById("titleErr");
    const priceErr = document.getElementById("priceErr");
    const listingMsg = document.getElementById("listingMsg");
    const listingErr = document.getElementById("listingErr");
    listingMsg.textContent = "";
    let valid = true;

    if (title === "") {
        titleErr.innerText = "Title is required";
        valid = false;
    } else titleErr.innerText = "";

    if (price <= 0) {
        priceErr.innerText = "Price must be more than 0";
        valid = false;
    } else priceErr.innerText = "";

    if (planSelect1.value === "") {
        listingErr.innerText = "There are no payment plans yet";
        valid = false;
    } else listingErr.innerText = "";

    if (!valid) return;

    const planIds = [Number(planSelect1.value)];
    if (planSelect2.value !== "") {
        planIds.push(Number(planSelect2.value));
    }

    try {
        const res = await fetch(`${API}/api/v1/listings`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ title, description, price, account_id: accountId, plan_ids: planIds })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            listingMsg.textContent = "Item posted";
            document.getElementById("listingTitle").value = "";
            document.getElementById("listingDescription").value = "";
            document.getElementById("listingPrice").value = "";
            loadMyListings();
        } else {
            listingErr.innerText = data.error || "Could not post item";
        }
    } catch (err) {
        console.error(err);
        listingErr.innerText = "Could not connect to server. Is the backend running?";
    }
});

async function loadPage() {
    await loadMe();
    if (myRole === "user") {
        requestSection.style.display = "block";
        loadMyRequests();
    }
    if (myRole === "seller") {
        postSection.style.display = "block";
        loadAccountOptions();
        loadPlanOptions();
        listingsSection.style.display = "block";
        salesSection.style.display = "block";
        loadMyListings();
        loadSales();
    }
}

async function loadMyListings() {
    myListingsMsg.textContent = "Loading your items...";
    try {
        const res = await fetch(`${API}/api/v1/listings/mine`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || "Failed to load");
        }

        myListingsMsg.textContent = "";
        myListingsList.innerHTML = "";

        if (data.length === 0) {
            myListingsMsg.textContent = "You have not posted any items yet.";
            return;
        }

        data.forEach(listing => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${esc(listing.title)}</td>
        <td>${Number(listing.price).toFixed(2)} EGP</td>
        <td><span class="status ${esc(listing.status)}">${esc(listing.status)}</span></td>
      `;
            myListingsList.appendChild(row);

            const actionCell = document.createElement("td");
            if (listing.status !== "sold") {
                const deleteBtn = document.createElement("button");
                deleteBtn.textContent = "Delete";
                deleteBtn.addEventListener("click", () => deleteListing(listing.id));
                actionCell.appendChild(deleteBtn);
            }
            row.appendChild(actionCell);
        });
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        myListingsMsg.textContent = msg;
    }
}

async function deleteListing(id) {
    try {
        const res = await fetch(`${API}/api/v1/listings/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            loadMyListings();
        } else {
            myListingsMsg.textContent = data.error || "Could not delete item";
        }
    } catch (err) {
        console.error(err);
        myListingsMsg.textContent = "Cannot connect to server";
    }
}

async function loadSales() {
    salesMsg.textContent = "Loading sales...";
    try {
        const res = await fetch(`${API}/api/v1/purchases/sales`, {
            method: "GET",
            credentials: "include"
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || "Failed to load");
        }

        salesMsg.textContent = "";
        salesList.innerHTML = "";

        if (data.length === 0) {
            salesMsg.textContent = "No sales yet.";
            return;
        }

        data.forEach(sale => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${esc(sale.title)}</td>
        <td>${esc(sale.buyer_name)}</td>
        <td>${esc(sale.plan_name)}</td>
        <td>${Number(sale.paid).toFixed(2)} EGP</td>
        <td>${Number(sale.remaining).toFixed(2)} EGP</td>
        <td>${esc(sale.payments_left)}</td>
        <td><span class="status ${esc(sale.status)}">${esc(sale.status)}</span></td>
      `;
            salesList.appendChild(row);
        });
    } catch (error) {
        const msg = error instanceof TypeError ? "Cannot connect to server. Is the backend running?" : error.message;
        salesMsg.textContent = msg;
    }
}

loadPage();