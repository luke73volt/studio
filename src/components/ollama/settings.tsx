'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface SettingsProps {
  serverUrl: string;
  setServerUrl: (url: string) => void;
  model: string;
  setModel: (model: string) => void;
  onSave: () => void;
}

export function Settings({ serverUrl, setServerUrl, model, setModel, onSave }: SettingsProps) {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Settings</CardTitle>
        <CardDescription>
          Configure your Ollama server settings.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="server-url">Ollama Server URL</Label>
          <Input
            id="server-url"
            value={serverUrl}
            onChange={(e) => setServerUrl(e.target.value)}
            placeholder="http://localhost:11434"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="model">Model Name</Label>
          <Input
            id="model"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="llama3"
          />
        </div>
        <Button onClick={onSave} className="w-full">Save Settings</Button>
      </CardContent>
    </Card>
  );
}
