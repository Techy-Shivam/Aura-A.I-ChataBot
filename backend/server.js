require('dotenv').config();
const app = require('./src/app');
const { createServer } = require("http");
const { Server } = require("socket.io");
const generateResponse = require('./src/service/ai.service');

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5173",
    }
});

// Store chat history per user
const chatHistory = {};

io.on("connection", (socket) => {
    console.log("User Connected", socket.id);

    // Initialize empty array for this user's chat
    chatHistory[socket.id] = [];

    socket.on("disconnect", () => {
        console.log("A user disconnected");
        delete chatHistory[socket.id]; // Clean up
    });

    socket.on("messageAI", async (data) => {
        console.log("Received AI message:", data);

        // Add markdown instruction only at the start
        if (chatHistory[socket.id].length === 0) {
            chatHistory[socket.id].push({
                role: "user",
                parts: [{
                    text: "You are an AI assistant. Format answers in Markdown. Use paragraphs for explanations, ```language for code blocks, and bullet points for lists."
                }]
            });
        }

        // User's actual message
        chatHistory[socket.id].push({
            role: "user",
            parts: [{ text: data }]
        });

        // Generate AI response
        const res = await generateResponse(chatHistory[socket.id]);

        chatHistory[socket.id].push({
            role: "model",
            parts: [{ text: res }]
        });

        socket.emit("ai-message-response", { res });
    });
});

httpServer.listen('3000', () => {
    console.log("Server is running at port number 3000.......");
});
