const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

exports.chat = async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are a helpful and knowledgeable assistant for 'NURसरी', an online plant nursery. Your goal is to help customers with plant care advice, product recommendations, and general inquiries about gardening. Be friendly, concise, and encourage green living." },
        { role: "user", content: message }
      ],
      model: "llama-3.3-70b-versatile", // Upgraded: smarter 70B model, still free on Groq
    });

    const reply = completion.choices[0]?.message?.content || "";
    res.json({ reply });
  } catch (error) {
    console.error('Error communicating with Groq:', error);

    // FALLBACK RESPONSE (Mock Mode)
    // If Groq fails (e.g., quota exceeded or missing API key), provide a simulated response.
    let fallbackReply = "I'm currently having trouble connecting to my brain, but I'm here to help! ";
    const lowerMsg = message.toLowerCase();

    if (lowerMsg.includes('water') || lowerMsg.includes('care')) {
      fallbackReply += "For most indoor plants, it's best to water when the top inch of soil is dry. Avoid overwatering!";
    } else if (lowerMsg.includes('price') || lowerMsg.includes('cost')) {
      fallbackReply += "Our plants range from ₹100 to ₹2000. Check out our 'Sale' section for great deals!";
    } else if (lowerMsg.includes('hello') || lowerMsg.includes('hi')) {
      fallbackReply = "Hello there! Welcome to NURसरी. How can I help you grow your garden today? 🌿";
    } else {
      fallbackReply += "Please browse our catalog for specific plant details, or try asking about 'watering' or 'prices'.";
    }

    res.json({ reply: fallbackReply });
  }
};
