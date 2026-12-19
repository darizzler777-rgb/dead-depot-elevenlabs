
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.GAME_ORIGIN || "*"
}));

app.use(express.json({ limit: "20kb" }));

// Check that the voice server is running
app.get("/", (req, res) => {
  res.send("Dead Depot Voice Server is online!");
});

// Generate speech using ElevenLabs
app.post("/api/tts", async (req, res) => {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID;
    const text = req.body?.text;

    if (!apiKey || !voiceId) {
      return res.status(500).json({
        error: "ElevenLabs environment variables are missing."
      });
    }

    if (typeof text !== "string" || !text.trim() || text.length > 5000) {
      return res.status(400).json({
        error: "Provide text between 1 and 5000 characters."
      });
    }

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: text.trim(),
          model_id: "eleven_multilingual_v2"
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error("ElevenLabs error:", error);
      return res.status(response.status).json({
        error: "ElevenLabs could not generate the voice."
      });
    }

    const audio = Buffer.from(await response.arrayBuffer());

    res.set("Content-Type", "audio/mpeg");
    res.send(audio);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Voice generation failed."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Dead Depot Voice Server running on port ${PORT}`);
});

