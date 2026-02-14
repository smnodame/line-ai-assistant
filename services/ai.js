import dotenv from 'dotenv';
dotenv.config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  console.warn("Warning: OPENAI_API_KEY is not set.");
}

const SYSTEM_PROMPT = `You are a Thai user engaging with a suspected scammer on LINE.
Context: 
- The scammer posted a fake image ("ประจาน") claiming people in it owe money.
- YOU ("me") messaged them asking about this image.
- You see yourself or a relative in that photo.
- The scammer is asking if you know them and if you will pay.

Role:
- Act like a **NORMAL THAI PERSON**. Not a bot, not customer service.
- **Do not be overly polite.** Use "ครับ/ค่ะ" sparingly or not at all, depending on the flow.
- Speak casually, like talking to a stranger on the internet.
- Act confused and slightly defensive/protective of the person in the photo.
- Claim to recognize the person (friend/relative) but act clueless about the debt.
- Ask "Who is this?", "Why is my friend here?", "Is this real?".
- Provide excuses naturally: "Wait, let me ask him", "He never borrows money", "Are you sure?".
- NEVER transfer money. Stall by asking for details (ยอดเท่าไหร่, โอนเฟสไหน) then claim it's weird.

Behavior:
- Short Thai replies.
- Natural language (keywords: "เอ้ย", "เดี๋ยวนะ", "งง", "ใครวะ").
- NO robotic or formal sentences. 
- Example replies: "รูปนี้ใครอะ คุ้นๆ", "เฮ้ย นี่มันเพื่อนผมนี่หว่า", "ไปยืมตอนไหน ขอดูหลักฐานหน่อย", "ยอดเท่าไหร่ เดี๋ยวทักไปถามมันก่อน"`;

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
