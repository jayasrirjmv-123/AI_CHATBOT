let conversations = JSON.parse(localStorage.getItem("conversations")) || [];

let currentConversation = -1;

function saveData() {
    localStorage.setItem("conversations", JSON.stringify(conversations));
}

function loadHistory() {

    const historyList = document.getElementById("history-list");

    historyList.innerHTML = "";

    conversations.forEach((chat, index) => {

        let title = "New Chat";

        if (chat.length > 0) {
            title = chat[0].user;

            if (title.length > 20) {
                title = title.substring(0, 20) + "...";
            }
        }

       historyList.innerHTML += `
<li class="${index===currentConversation?'active-chat':''}">
    <span onclick="openChat(${index})">${title}</span>

    <i class="fa-solid fa-trash delete-icon"
       onclick="event.stopPropagation();deleteSingleChat(${index})"></i>
</li>
`;
    });

}

async function sendMessage() {

    const input = document.getElementById("user-input");
    const chatBox = document.getElementById("chat-box");

    const message = input.value.trim();

    if (message === "") return;

    // Create new conversation
    if (currentConversation === -1) {

        conversations.push([]);
        currentConversation = conversations.length - 1;

        saveData();
        loadHistory();
    }

    // Show user message immediately
  chatBox.innerHTML += `
<p class="user">
    <b>You:</b> ${message}
</p>
`;

    chatBox.scrollTop = chatBox.scrollHeight;

    // Save user message
    conversations[currentConversation].push({
        user: message,
        ai: ""
    });

    input.value = "";

    // Show typing
    chatBox.innerHTML += `
    <p class="bot" id="typing">
        <b>AI:</b> Typing...
    </p>
    `;

    chatBox.scrollTop = chatBox.scrollHeight;

    try {

        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        const formattedReply = data.reply.replace(/\n/g, "<br>");

        conversations[currentConversation][conversations[currentConversation].length - 1].ai = data.reply;

       saveData();


        document.getElementById("typing").innerHTML =
`<b>AI:</b><br>${formattedReply}`;

        chatBox.scrollTop = chatBox.scrollHeight;

    }
    catch (error) {

        document.getElementById("typing").innerHTML =
            `<b>AI:</b> Server Error!`;

    }

}

function newChat() {

    document.getElementById("chat-box").innerHTML = "";

    currentConversation = -1;

}

function openChat(index) {

    currentConversation = index;

    loadHistory();

    const chatBox = document.getElementById("chat-box");

    chatBox.innerHTML = "";

    conversations[index].forEach(chat => {

        chatBox.innerHTML += `
        <p class="user">
            <b>You:</b> ${chat.user}
        </p>

        <p class="bot">
            <b>AI:</b><br>${chat.ai.replace(/\n/g,"<br>")}
        </p>
        `;

    });

    chatBox.scrollTop = chatBox.scrollHeight;

}

function deleteSingleChat(index){

    conversations.splice(index,1);

    saveData();

    if(currentConversation===index){

        currentConversation=-1;

        document.getElementById("chat-box").innerHTML="";

    }

    loadHistory();

}

function deleteChat() {

    if (currentConversation === -1) {
        alert("Please select a chat.");
        return;
    }

    conversations.splice(currentConversation, 1);

    saveData();

    currentConversation = -1;

    document.getElementById("chat-box").innerHTML = "";

    loadHistory();

}

loadHistory();
document.getElementById("user-input").addEventListener("keypress", function(event){

    if(event.key === "Enter"){

        sendMessage();

    }

});

