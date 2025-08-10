const { GoogleGenAI } = require("@google/genai");
const { prependListener } = require("../app");

const ai = new GoogleGenAI({});

async function generateResponse(chatHistory) {
    const res=await ai.models.generateContent({
        model:"gemini-2.0-flash",
        contents:chatHistory,
    })
    return res.text;
}

module.exports=generateResponse