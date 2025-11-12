const usersContainer = document.getElementById("usersContainer");
let users = JSON.parse(localStorage.getItem("users")) || [];
let purchases = JSON.parse(localStorage.getItem("purchases")) || [];

function renderUsers() {
    if (users.length === 0) {
        usersContainer.innerHTML = "<p>No registered users.</p>";
        return;
    }

    usersContainer.innerHTML = users.map(user => {
        let userPurchases = purchases.filter(p => p.user === user.username);

        return `
        <div class="post-card" style="margin-bottom:25px;">
            <p><b>User:</b> ${user.username}</p>
            <p><b>Contact:</b> ${user.contact}</p>
            <p><b>Balance:</b> KES ${user.balance}</p>

            <h3 style="margin-top:10px;">Purchases</h3>
            ${
                userPurchases.length === 0 
                ? "<p>No packages purchased.</p>"
                : userPurchases.map(p => `
                    <p>- ${p.packageName} (expires: ${p.expiry})</p>
                `).join("")
            }
        </div>
        `;
    }).join("");
}

renderUsers();
