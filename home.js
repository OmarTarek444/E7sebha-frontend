const welcomeText = document.getElementById("welcomeText");
const roleText = document.getElementById("roleText");
const logoutBtn = document.getElementById("logoutBtn");

async function loadUser() {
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
    welcomeText.textContent = "Welcome " + data.name;
    roleText.textContent = data.email + " (" + data.role + ")";
    logoutBtn.style.display = "inline-block";
  } catch (err) {
    welcomeText.textContent = "Cannot connect to server";
  }
}

logoutBtn.addEventListener("click", async () => {
  await fetch(`${API}/api/v1/auth/logout`, { method: "POST", credentials: "include" });
  window.location.href = "login.html";
});

loadUser();