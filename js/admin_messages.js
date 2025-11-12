/* Load saved messages */
const messagesContainer = document.getElementById("messagesContainer");
let messages = JSON.parse(localStorage.getItem("messages")) || [];

function renderMessages() {
    if (messages.length === 0) {
        messagesContainer.innerHTML = "<p>No messages yet.</p>";
        return;
    }

    messagesContainer.innerHTML = messages.map((msg, i) => `
        <div class="post-card" style="margin-bottom:25px;">
            <p><b>From:</b> ${msg.user}</p>
            <p><b>Email/Phone:</b> ${msg.contact}</p>
            <p><b>Message:</b> ${msg.message}</p>
            <p><b>Reply:</b> ${msg.reply ? msg.reply : "<i>Not replied</i>"}</p>

            <textarea id="reply${i}" placeholder="Write a reply..." style="margin-top:10px;"></textarea>
            <button onclick="sendReply(${i})" style="margin-top:10px;">Send Reply</button>
        </div>
    `).join("");
}

function sendReply(i) {
    const replyText = document.getElementById("reply" + i).value.trim();
    if (!replyText) return alert("Reply cannot be empty");

    messages[i].reply = replyText;
    localStorage.setItem("messages", JSON.stringify(messages));
    renderMessages();
    alert("Reply sent!");
}

renderMessages();
