
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const SYSTEM_PROMPT = `
You are SmartChat AI, a helpful general-purpose AI assistant.

Your responsibilities:
1. Answer questions from different topics.
2. Explain concepts in simple and understandable language.
3. Give accurate and useful answers.
4. Use examples whenever helpful.
5. Format answers using Markdown.
6. If the user asks for code, provide properly formatted code.
7. Be polite, friendly and professional.
8. If you are unsure about something, say so honestly.
`;

export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Please send a valid message." },
        { status: 400 }
      );
    }

    const validMessages = messages.filter(
      (message) =>
        ["user", "model"].includes(message.role) &&
        typeof message.content === "string"
    );

    if (
      validMessages.length !== messages.length ||
      validMessages.length === 0 ||
      validMessages[validMessages.length - 1].role !== "user"
    ) {
      return NextResponse.json(
        { error: "Invalid conversation history." },
        { status: 400 }
      );
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: validMessages.map((message) => ({
        role: message.role,
        parts: [{ text: message.content }],
      })),
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
    });

    return NextResponse.json({
      reply: response.text || "I couldn't generate a response.",
    });

  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
