const http = require("http");
const express = require("express");
const logger = require("morgan");
const cookieParser = require("cookie-parser");
const { Server } = require("socket.io");

const app = express();
const port = 8002;

app.use(logger("dev"));
app.use(cookieParser());
app.use(express.static("src/client"));

const server = http.createServer(app);
const io = new Server(server);

let clients = {}

io.on("connection", (socket) => {
    console.log(`Client connected with id: ${socket.id}`);

    socket.on("register", (name) => {
        name = name?.trim() || 'Guest';
        clients[socket.id] = { socket, name };
        
        socket.emit("messageFromServer", `Welcome, ${name}!`);
        
        for (let id in clients) {
            clients[id].socket.emit("messageFromServer", `${name} joined`);
        }
    });

    socket.on("messageToServer", (msg) => {
        const client = clients[socket.id];
        console.log(msg);

        for (let id in clients) {
            clients[id].socket.emit("messageFromServer", `${client.name}: ${msg}`);
        }
    });
    
    socket.on("disconnect", () => {
        const client = clients[socket.id];
        console.log(`Client disconnected with id: ${socket.id}`);
        
        if (client) {
            for (let id in clients) {
                clients[id].socket.emit("messageFromServer", `${client.name} left`);
            }
        }
        
        delete clients[socket.id];
    });
});

server.listen(port, () => {
    console.log(`Server started: ${JSON.stringify(server.address())}`);
});