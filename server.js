const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
const PORT = 3000;

let conversations = [];

app.use(express.json());
app.use(express.static("public"));

app.post("/chat", async (req, res) => {

    const userMessage = req.body.message;

    conversations.push({
    role: "user",
    content: userMessage
});

    try {

        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "openai/gpt-3.5-turbo",
              messages: conversations 
            },
            {
                headers: {
                    "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );  
              const reply = response.data.choices[0].message.content;

              conversations.push({
    role: "assistant",
    content: reply
});

        res.json({
            reply: reply
        });

    } catch (error) {

        console.log(error.response?.data || error.message);

        res.json({
            reply: "Sorry! Unable to connect to OpenRouter."
        });

    }

});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});