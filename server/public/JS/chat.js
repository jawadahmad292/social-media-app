let currentUser = null;
let selectedUserId = null;

const chatBox = document.getElementById("chatMessages");
const messageInput = document.getElementById("messageInput");
const friendsList = document.getElementById("friendsList");

const socket = io();

socket.on("connect", () => {
  if (currentUser) {
    socket.emit("register", currentUser.id);
  }
});

socket.on("new_message", (message) => {
  if (
    message.sender == selectedUserId ||
    message.receiver == selectedUserId
  ) {
    addMessage(message);
  }
});

function addMessage(message) {
  const div = document.createElement("div");
  const senderId = message.sender;

  if (senderId == currentUser.id) {
    div.className = "message sent";
  } else {
    div.className = "message received";
  }

  div.textContent = message.text || "";
  chatBox.appendChild(div);
}

async function loadMessages() {
  const res = await fetch(`/messages/${currentUser.id}/${selectedUserId}`, {
    credentials: "include",
  });
  const messages = await res.json();

  chatBox.innerHTML = "";
  for (const message of messages) {
    addMessage(message);
  }
}

async function openChat(friendId) {
  selectedUserId = friendId;
  messageInput.disabled = false;
  await loadMessages();
}

async function sendMessage() {
    const text = messageInput.value;
  const res = await fetch("/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ text: text, receiverId: selectedUserId }),
  });

  const data = await res.json();
  if (data.data) {
    addMessage(data.data);
  }

  messageInput.value = "";
  chatBox.scrollTop = chatBox.scrollHeight;
}

function showFriends(friends) {
  friendsList.innerHTML = "";

  if (friends.length === 0) {
    chatBox.innerHTML = '<div class="message received">No friends found</div>';
    return;
  }

  friends.forEach((friend) => {
    const button = document.createElement("button");
    const img = document.createElement("img");
    const span = document.createElement("span");

    let imageUrl = "/upload/image.png";
    if (friend.profilePic) {
      if (friend.profilePic.startsWith("http")) {
        imageUrl = friend.profilePic;
      } else {
        imageUrl = `/upload/${friend.profilePic}`;
      }
    }

    button.className = "friend-item";
    button.dataset.userid = friend._id;
    img.src = imageUrl;
    span.textContent = friend.username;

    button.appendChild(img);
    button.appendChild(span);
    button.onclick = function () {
      openChat(button.dataset.userid);
    };

    friendsList.appendChild(button);
  });
}

async function getFriends() {
  const res = await fetch(`/following/${currentUser.id}`, {
    credentials: "include",
  });
  const data = await res.json();

  const list = [];
  const rows = data.following || [];

  rows.forEach((row) => {
    list.push(row.followedId);
  });

  return list;
}

async function init() {
  const authRes = await fetch("/verify-auth", { credentials: "include" });
  if (!authRes.ok) {
    window.location.href = "./login.html";
    return;
  }

  const authData = await authRes.json();
  currentUser = authData.user;
  messageInput.disabled = true;
  socket.emit("register", currentUser.id);

  const friends = await getFriends();
  showFriends(friends);

  if (friends.length > 0) {
    openChat(friends[0]._id);
  }

  messageInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      sendMessage();
    }
  });
}

window.sendMessage = sendMessage;
document.addEventListener("DOMContentLoaded", init);
