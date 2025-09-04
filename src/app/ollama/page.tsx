'use client';

import { useState, useEffect, FormEvent } from 'react';
import { Settings } from '@/components/ollama/settings';
import { ChatMessages, Message } from '@/components/ollama/chat-messages';
import { ChatInput } from '@/components/ollama/chat-input';
import { streamOllamaResponse } from '@/lib/ollama';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Settings as SettingsIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function OllamaPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [serverUrl, setServerUrl] = useState('');
  const [model, setModel] = useState('llama3'); // Default model
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Load settings and history from local storage on initial render
  useEffect(() => {
    const storedUrl = localStorage.getItem('ollama_server_url');
    setServerUrl(storedUrl || 'http://localhost:11434');

    const storedModel = localStorage.getItem('ollama_model');
    setModel(storedModel || 'llama3');

    const storedMessages = localStorage.getItem('ollama_chat_history');
    if (storedMessages) {
      setMessages(JSON.parse(storedMessages));
    }
  }, []);

  const handleSaveSettings = () => {
    localStorage.setItem('ollama_server_url', serverUrl);
    localStorage.setItem('ollama_model', model);
    toast({
      title: "Settings Saved",
      description: "Your Ollama settings have been updated.",
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !serverUrl) {
      if (!serverUrl) {
        setError("Ollama Server URL is not set. Please configure it in the settings.");
      }
      return;
    }

    const userMessage: Message = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setError(null);

    const assistantMessage: Message = { role: 'assistant', content: '' };
    setMessages(prev => [...prev, assistantMessage]);

    let fullResponse = '';
    await streamOllamaResponse(
      serverUrl,
      model,
      newMessages,
      (chunk) => {
        fullResponse += chunk;
        setMessages([...newMessages, { role: 'assistant', content: fullResponse }]);
      },
      (err) => {
        setIsLoading(false);
        if (err) {
          const errorMessage = `Error from Ollama: ${err.message}`;
          setError(errorMessage);
          setMessages([...newMessages, { role: 'assistant', content: errorMessage }]);
        } else {
            const finalMessages = [...newMessages, { role: 'assistant', content: fullResponse }];
            setMessages(finalMessages);
            localStorage.setItem('ollama_chat_history', JSON.stringify(finalMessages));
        }
      }
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <header className="flex items-center justify-between p-4 border-b">
        <h1 className="text-lg font-semibold md:text-2xl">Ollama Chat</h1>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon">
              <SettingsIcon className="h-4 w-4" />
              <span className="sr-only">Settings</span>
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Settings</SheetTitle>
            </SheetHeader>
            <div className="py-4">
              <Settings
                serverUrl={serverUrl}
                setServerUrl={setServerUrl}
                model={model}
                setModel={setModel}
                onSave={handleSaveSettings}
              />
            </div>
          </SheetContent>
        </Sheet>
      </header>
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          <ChatMessages messages={messages} />
        </div>
        {error && <p className="p-2 text-sm text-red-500 text-center">{error}</p>}
        <div className="p-4 border-t">
            <ChatInput
              input={input}
              setInput={setInput}
              handleSubmit={handleSubmit}
              isLoading={isLoading}
            />
        </div>
      </main>
    </div>
  );
}
