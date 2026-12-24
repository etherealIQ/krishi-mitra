// Login page script: sends the username and password to the server and saves the login token.

var loginForm = document.getElementById("loginForm");
var loginMessage = document.getElementById("loginMessage");

// If already logged in, go straight to the dashboard
if (localStorage.getItem("adminToken")) {
    window.location.href = "admin.html";
}

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();
    login();
});

async function login() {
    var username = document.getElementById("username").value.trim();
    var password = document.getElementById("password").value;

    if (username == "" || password == "") {
        loginMessage.textContent = "Enter your username and password.";
        return;
    }

    loginMessage.textContent = "Logging in...";

    try {
        var response = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: username, password: password })
        });
        var data = await response.json();

        if (data.success == false) {
            loginMessage.textContent = data.error;
            return;
        }

        localStorage.setItem("adminToken", data.token);
        localStorage.setItem("adminName", data.fullName);
        localStorage.setItem("adminRole", data.role);
        window.location.href = "admin.html";
    }
    catch (error) {
        loginMessage.textContent = "Could not reach the server.";
    }
}
