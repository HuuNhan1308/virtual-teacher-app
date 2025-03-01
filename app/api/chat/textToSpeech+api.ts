import OpenAI from "openai";

export async function POST(request: Request) {
  try {
    console.log("Starting text-to-speech conversion...");
    const { text, apiKey, voice = "alloy" } = await request.json();

    if (!text) {
      return Response.json({ error: "No text provided" }, { status: 400 });
    }
    
    if (!apiKey) {
      return Response.json({ error: "OpenAI API key not provided" }, { status: 400 });
    }
    
    // Tạo instance của OpenAI
    const openai = new OpenAI({ apiKey });
    
    // Sử dụng instance OpenAI để gọi API text-to-speech
    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: voice, // alloy, echo, fable, onyx, nova, shimmer
      input: text,
    });

    // Chuyển đổi response thành ArrayBuffer
    const buffer = await mp3.arrayBuffer();
    
    // Trả về file audio dưới dạng stream
    return new Response(buffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": buffer.byteLength.toString(),
      },
    });
  } catch (error) {
    console.error("Error in text-to-speech conversion:", error);
    return Response.json({ error: "Text-to-speech conversion failed" }, { status: 500 });
  }
}
