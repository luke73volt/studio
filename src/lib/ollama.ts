import { Message } from "@/components/ollama/chat-messages";

export async function streamOllamaResponse(
  serverUrl: string,
  model: string,
  messages: Message[],
  onChunk: (chunk: string) => void,
  onDone: (error?: Error) => void
) {
  const url = new URL('/api/chat', serverUrl).toString();

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Request failed with status ${response.status}: ${errorBody}`);
    }

    if (!response.body) {
      throw new Error("Response body is null");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let done = false;
    while (!done) {
      const { value, done: readerDone } = await reader.read();
      if (readerDone) {
        done = true;
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.trim() === '') continue;
        try {
          const parsed = JSON.parse(line);
          if (parsed.message && parsed.message.content) {
            onChunk(parsed.message.content);
          }
          if (parsed.done) {
            done = true;
            break;
          }
        } catch (error) {
          console.error("Failed to parse stream chunk:", line, error);
        }
      }
    }
    onDone();
  } catch (error) {
    console.error("Error streaming Ollama response:", error);
    onDone(error instanceof Error ? error : new Error(String(error)));
  }
}
