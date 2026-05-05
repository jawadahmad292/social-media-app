import { io } from "socket.io-client";

export const socket = io("http://localhost:8003", {
    transports: ["websocket", "polling"],
    withCredentials: true,
});

// Add connection logging
socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
});

socket.on("disconnect", () => {
    console.log("Socket disconnected");
});

socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error);
});

// import { io } from "socket.io-client";

// const socket = io("http://localhost:8001", {
//     withCredentials: true,
// });

// export default socket;
