import OpenAI from "openai";

export async function POST(request: Request) {
  try {
    console.log("Start transcribing audio...");
    const formData = await request.formData();
    const audioFile = formData.get('file') as any;
    const apiKey = formData.get('apiKey') as string;

    if (!audioFile) {
      return Response.json({ error: "No audio file provided" }, { status: 400 });
    }
    
    if (!apiKey) {
      return Response.json({ error: "OpenAI API key not provided" }, { status: 400 });
    }
    
    // Tạo instance của OpenAI
    const openai = new OpenAI({ apiKey });
    
    // Sử dụng instance OpenAI để gọi API transcription
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      language: "en",
    });

    return Response.json({ text: transcription.text });
  } catch (error) {
    console.error("Error transcribing audio:", error);
    return Response.json({ error: "Transcription failed" }, { status: 500 });
  }
} 