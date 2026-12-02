const requestSection = document.getElementById("requestSection");
const postSection = document.getElementById("postSection");
const requestBtn = document.getElementById("requestBtn");
const requestMsg = document.getElementById("requestMsg");
const listingForm = document.getElementById("listingForm");
const accountSelect = document.getElementById("listingAccount");
const planSelect1 = document.getElementById("listingPlan1");
const planSelect2 = document.getElementById("listingPlan2");
let myRole = "";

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
    }
}

loadPage();