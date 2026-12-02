const emailText = document.getElementById("emailText");
const nameInput = document.getElementById("profileName");
const nameForm = document.getElementById("nameForm");
const passwordForm = document.getElementById("passwordForm");

async function loadProfile() {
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
    nameInput.value = data.name;
    emailText.textContent = data.email + " (" + data.role + ")";
    if (data.theme === "dark") {
      document.body.classList.add("dark");
    }
  } catch (err) {
    emailText.textContent = "Cannot connect to server";
  }
}

nameForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const nameErr = document.getElementById("profileNameErr");
  const nameMsg = document.getElementById("nameMsg");
  nameMsg.textContent = "";

  if (name === "") {
    nameErr.innerText = "Name is required";
    return;
  } else nameErr.innerText = "";

  try {
    const res = await fetch(`${API}/api/v1/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name })
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      nameMsg.textContent = "Name saved";
    } else {
      nameErr.innerText = data.error || "Could not save name";
    }
  } catch (err) {
    console.error(err);
    nameErr.innerText = "Could not connect to server. Is the backend running?";
  }
});

passwordForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const currentPassword = document.getElementById("currentPassword").value;
  const newPassword = document.getElementById("newPassword").value;

  const currentErr = document.getElementById("currentPassErr");
  const newErr = document.getElementById("newPassErr");
  const passwordMsg = document.getElementById("passwordMsg");
  passwordMsg.textContent = "";
  let valid = true;

  if (currentPassword === "") {
    currentErr.innerText = "Current password is required";
    valid = false;
  } else currentErr.innerText = "";

  const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  if (!strong.test(newPassword)) {
    newErr.innerText = "8+ chars with upper, lower, number and special character";
    valid = false;
  } else newErr.innerText = "";

  if (!valid) return;

  try {
    const res = await fetch(`${API}/api/v1/profile/password`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword })
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      passwordMsg.textContent = "Password changed";
      document.getElementById("currentPassword").value = "";
      document.getElementById("newPassword").value = "";
    } else {
      newErr.innerText = data.error || "Could not change password";
    }
  } catch (err) {
    console.error(err);
    newErr.innerText = "Could not connect to server. Is the backend running?";
  }
});

loadProfile();