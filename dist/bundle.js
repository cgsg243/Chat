(function () {
    'use strict';

    const http = require("http");
    const express = require("express");
    const logger = require("morgan");
    const cookieParser = require("cookie-parser");
    const { Server } = require("socket.io");

    const app = express();
    const port = 8002;

    app.use(logger("dev"));
    app.use(cookieParser());
    app.use(express.static("dist"));

    const server = http.createServer(app);
    const io = new Server(server);

    const users = new Map();

    io.on("connection", (socket) => {
        console.log(`Client connected with id: ${socket.id}`);

        socket.on("register", (username) => {
            console.log(`User registered: ${username} (${socket.id})`);
            
            users.set(socket.id, {
                username: username,
                socket: socket
            });
            
            io.emit("message", {
                sender: "System",
                text: `${username} joined the chat`,
                timestamp: Date.now()
            });
            
            const onlineUsers = Array.from(users.values()).map(u => u.username);
            io.emit("users", onlineUsers);
            
            console.log(`Online users: ${onlineUsers.join(', ')}`);
        });

        socket.on("messageToServer", (msg) => {
            const user = users.get(socket.id);
            
            if (user) {
                console.log(`Message from ${user.username}: ${msg.text || msg}`);
                
                io.emit("message", {
                    sender: user.username,
                    text: msg.text || msg,
                    timestamp: msg.timestamp || Date.now()
                });
            } else {
                console.log(`Message from unregistered user ${socket.id}: ${msg}`);
            }
        });

        socket.on("disconnect", () =>
        {
            console.log(`Client disconnected with id: ${socket.id}`);
            
            const user = users.get(socket.id);
            if (user) {
                console.log(`User left: ${user.username}`);
                
                io.emit("message", {
                    sender: "System",
                    text: `${user.username} left the chat`,
                    timestamp: Date.now()
                });
                
                users.delete(socket.id);
                const onlineUsers = Array.from(users.values()).map(u => u.username);
                io.emit("users", onlineUsers);
                
                console.log(`Online users: ${onlineUsers.length > 0 ? onlineUsers.join(', ') : 'none'}`);
            }
        });
    });

    server.listen(port, () => {
        console.log(`Server started: ${JSON.stringify(server.address())}`);
        console.log(`Chat server running on http://localhost:${port}`);
    });

})();
//# sourceMappingURL=bundle.js.map
