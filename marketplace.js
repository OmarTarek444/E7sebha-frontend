const listingsList = document.getElementById("listingsList");
let myId = 0;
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
    listingsList.innerHTML = '<p class="placeholder">Loading items...</p>';
    try {
        const res = await fetch(`${API}/api/v1/listings`, {
            method: "GET",
            credentials: "include"
        });

        if (res.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || "Failed to load");
        }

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
        <p class="balance">${esc(listing.price)} EGP</p>
      `;
            listingsList.appendChild(card);

            if (myRole === "admin") {
                const removeBtn = document.createElement("button");
                removeBtn.textContent = "Remove";
                removeBtn.addEventListener("click", () => removeListing(listing.id));
                card.appendChild(removeBtn);
            }
        });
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

async function loadPage() {
    await loadMe();
    loadListings();
}

loadPage();