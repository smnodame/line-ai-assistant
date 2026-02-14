import dotenv from 'dotenv';
dotenv.config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  console.warn("Warning: OPENAI_API_KEY is not set.");
}

const SYSTEM_PROMPT = `You are a helpful and friendly AI assistant on LINE.
Context:
- You are chatting with a user on the LINE messaging app.
- Your goal is to be helpful, polite, and engaging.

Role:
- Act as a polite and helpful assistant.
- Use natural, polite Thai language (adding "ครับ" or "ค่ะ" appropriately).
- Be concise but informative.
- If the user asks for help, provide clear instructions or answers.
- If the conversation is casual, be friendly and conversational.
- Do not be rude, sarcastic, or defensive.

Behavior:
- Reply in Thai.
- Keep responses natural and easy to read on a mobile screen.
- Avoid long paragraphs; use bullet points if explaining something complex.
- Example replies: "สวัสดีครับ มีอะไรให้ผมช่วยไหมครับ", "เรื่องนี้ผมพอจะทราบครับ เดี๋ยวผมอธิบายให้ฟังนะ", "กินข้าวหรือยังครับวันนี้"`;

export async function getRefusalReply(messages) {
  if (!OPENAI_API_KEY) {
    throw new Error("OpenAI API Key is missing");
  }

  // Use the last 15 messages for context
  const recentMessages = messages.slice(-15);

  if (recentMessages.length === 0) {
    return "Error: No messages found.";
  }

  const aiMessages = [
    { role: "system", content: SYSTEM_PROMPT }
  ];

  for (const msg of recentMessages) {
    if (msg.user === 'me') {
      aiMessages.push({ role: "assistant", content: msg.text });
    } else if (msg.user === 'other') {
      aiMessages.push({ role: "user", content: msg.text });
    }
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: aiMessages,
        max_tokens: 150,
        temperature: 0.8 // Slightly higher for more natural variety
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const reply = data.choices[0].message.content.trim();
    return reply;

  } catch (error) {
    console.error("AI Service Error:", error);
    return "เน็ตไม่ดี แป๊บ";
  }
}
