function sendContactMessage() {
    const name = document.getElementById("contactName").value.trim();
    const contact = document.getElementById("contactInfo").value.trim();
    const message = document.getElementById("contactMessage").value.trim();

    if (!name || !contact || !message) {
        alert("All fields required!");
        return;
    }

    let allMsgs = JSON.parse(localStorage.getItem("messages")) || [];

    allMsgs.push({
        user: name,
        contact: contact,
        message: message,
        reply: null,
        date: new Date().toLocaleString()
    });

    localStorage.setItem("messages", JSON.stringify(allMsgs));

    alert("Message sent to admin!");
    history.back();
}
