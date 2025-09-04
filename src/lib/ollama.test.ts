import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { streamOllamaResponse } from './ollama';
import type { Message } from '@/components/ollama/chat-messages';

// Mock the global fetch
global.fetch = vi.fn();

const createMockStream = (chunks: string[]) => {
  const stream = new ReadableStream({
    start(controller) {
      chunks.forEach(chunk => controller.enqueue(new TextEncoder().encode(chunk)));
      controller.close();
    },
  });
  return stream;
};

describe('streamOllamaResponse', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const serverUrl = 'http://localhost:11434';
  const model = 'test-model';
  const messages: Message[] = [{ role: 'user', content: 'Hello' }];

  it('should handle successful streaming and call onChunk and onDone correctly', async () => {
    const chunks = [
      '{"message": {"content": "Hello "}, "done": false}\n',
      '{"message": {"content": "World"}, "done": false}\n',
      '{"done": true}\n',
    ];
    const mockStream = createMockStream(chunks);
    (fetch as vi.Mock).mockResolvedValue({
      ok: true,
      body: mockStream,
    });

    const onChunk = vi.fn();
    const onDone = vi.fn();

    await streamOllamaResponse(serverUrl, model, messages, onChunk, onDone);

    expect(onChunk).toHaveBeenCalledTimes(2);
    expect(onChunk).toHaveBeenCalledWith('Hello ');
    expect(onChunk).toHaveBeenCalledWith('World');
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledWith();
  });

  it('should handle API errors when response is not ok', async () => {
    (fetch as vi.Mock).mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => 'Internal Server Error',
    });

    const onChunk = vi.fn();
    const onDone = vi.fn();

    await streamOllamaResponse(serverUrl, model, messages, onChunk, onDone);

    expect(onChunk).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledWith(new Error('Request failed with status 500: Internal Server Error'));
  });

  it('should handle network errors during fetch', async () => {
    const networkError = new Error('Network error');
    (fetch as vi.Mock).mockRejectedValue(networkError);

    const onChunk = vi.fn();
    const onDone = vi.fn();

    await streamOllamaResponse(serverUrl, model, messages, onChunk, onDone);

    expect(onChunk).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledWith(networkError);
  });

  it('should handle a null response body', async () => {
    (fetch as vi.Mock).mockResolvedValue({
      ok: true,
      body: null,
    });

    const onChunk = vi.fn();
    const onDone = vi.fn();

    await streamOllamaResponse(serverUrl, model, messages, onChunk, onDone);

    expect(onChunk).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledWith(new Error('Response body is null'));
  });

  it('should handle invalid JSON in the stream gracefully', async () => {
    const chunks = [
      '{"message": {"content": "Valid "}, "done": false}\n',
      'this is not a valid json\n',
      '{"message": {"content": "chunk"}, "done": false}\n',
      '{"done": true}\n',
    ];
    const mockStream = createMockStream(chunks);
    (fetch as vi.Mock).mockResolvedValue({
      ok: true,
      body: mockStream,
    });

    const onChunk = vi.fn();
    const onDone = vi.fn();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await streamOllamaResponse(serverUrl, model, messages, onChunk, onDone);

    expect(onChunk).toHaveBeenCalledTimes(2);
    expect(onChunk).toHaveBeenCalledWith('Valid ');
    expect(onChunk).toHaveBeenCalledWith('chunk');
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledWith();
    expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to parse stream chunk:', 'this is not a valid json', expect.any(Error));

    consoleErrorSpy.mockRestore();
  });
});
