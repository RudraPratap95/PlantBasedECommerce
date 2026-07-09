const API_URL = `${import.meta.env.VITE_SERVER_URL}/api/chat`;

const sendMessage = async (message) => {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error("Failed to send message");
    }

    return await response.json();
  } catch (error) {
    console.error("Chat Service Error:", error);
    throw error;
  }
};

export default {
  sendMessage,
};
