"use client";

import { useState, useEffect } from "react";
import { Button, Input, Badge } from "@/app/components/ui";

interface ConfigStatus {
  configured: boolean;
  hasUrl: boolean;
  apiUrl: string | null;
  modelName: string;
}

interface Model {
  id: string;
}

type TestStatus = "idle" | "testing" | "success" | "error";

export default function SettingsPage() {
  const [visionApiUrl, setVisionApiUrl] = useState("");
  const [visionApiKey, setVisionApiKey] = useState("");
  const [modelName, setModelName] = useState("");
  const [customModel, setCustomModel] = useState(false);
  const [storedUrl, setStoredUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<ConfigStatus | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [testStatus, setTestStatus] = useState<TestStatus>("idle");
  const [testMessage, setTestMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [availableModels, setAvailableModels] = useState<Model[]>([]);
  const [isFetchingModels, setIsFetchingModels] = useState(false);
  const [fetchModelsMessage, setFetchModelsMessage] = useState("");

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await fetch("/api/config");
        if (res.ok) {
          const data = await res.json();
          setStatus(data.data);
          setStoredUrl(data.data.apiUrl);
          setModelName(data.data.modelName || "");
          if (data.data.apiUrl) {
            setVisionApiUrl(data.data.apiUrl);
          }
        }
      } catch (e) {
        console.error("Failed to fetch config:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visionApiUrl: visionApiUrl || undefined,
          visionApiKey: visionApiKey || undefined,
          modelName: modelName || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setStatus(data.data);
        setStoredUrl(visionApiUrl || storedUrl);
        setVisionApiKey("");
        setSaveMessage({ type: "success", text: "Configuration saved successfully!" });
        setTimeout(() => setSaveMessage(null), 3000);
      } else {
        const data = await res.json();
        setSaveMessage({ type: "error", text: data.error || "Failed to save" });
      }
    } catch (e) {
      console.error("Failed to save config:", e);
      setSaveMessage({ type: "error", text: "Failed to save configuration" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    setTestStatus("testing");
    setTestMessage("");
    try {
      const res = await fetch("/api/config/test", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.data?.success) {
        setTestStatus("success");
        setTestMessage(data.data.message || "Connection successful!");
      } else {
        setTestStatus("error");
        setTestMessage(data.error || "Connection failed");
      }
    } catch (e) {
      console.error("Failed to test config:", e);
      setTestStatus("error");
      setTestMessage("Failed to connect to API");
    }
  };

  const handleFetchModels = async () => {
    if (!visionApiUrl) {
      setFetchModelsMessage("Please enter API URL first");
      return;
    }
    setIsFetchingModels(true);
    setFetchModelsMessage("");
    setAvailableModels([]);
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visionApiUrl, visionApiKey }),
      });
      if (res.ok) {
        const modelsRes = await fetch("/api/config/models");
        const modelsData = await modelsRes.json();
        if (modelsRes.ok && modelsData.data?.models) {
          setAvailableModels(modelsData.data.models);
          if (modelsData.data.models.length > 0) {
            setFetchModelsMessage(`Found ${modelsData.data.models.length} models`);
          } else {
            setFetchModelsMessage("No models found");
          }
        } else {
          setFetchModelsMessage(modelsData.error || "Failed to fetch models");
        }
      }
    } catch (e) {
      console.error("Failed to fetch models:", e);
      setFetchModelsMessage("Failed to connect");
    } finally {
      setIsFetchingModels(false);
    }
  };

  const canSave = visionApiUrl || visionApiKey || modelName;

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>

      <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
        <h3 className="font-semibold text-lg mb-4">Vision API Configuration</h3>
        <p className="text-gray-500 mb-4">
          Configure your hosted vision model for receipt parsing.
        </p>

        {isLoading ? (
          <div className="text-gray-500">Loading...</div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-sm text-gray-600">Status:</span>
              {status?.configured ? (
                <Badge variant="success">Configured</Badge>
              ) : (
                <Badge variant="warning">Not Configured</Badge>
              )}
            </div>

            {storedUrl && (
              <div className="bg-gray-50 rounded-lg p-3 text-sm">
                <span className="text-gray-500">Current URL: </span>
                <span className="font-mono text-gray-700">{storedUrl}</span>
              </div>
            )}

            <Input
              label="API URL"
              type="url"
              placeholder="https://open-webui.itestra.com/openai"
              value={visionApiUrl}
              onChange={(e) => setVisionApiUrl(e.target.value)}
            />
            <p className="text-sm text-gray-500 -mt-2">
              The base URL for your Open WebUI or compatible API
            </p>

            <Input
              label="API Key"
              type="password"
              placeholder={visionApiKey ? "••••••••••••••••" : "Enter API key"}
              value={visionApiKey}
              onChange={(e) => setVisionApiKey(e.target.value)}
            />
            <p className="text-sm text-gray-500 -mt-2">
              {visionApiKey ? "Enter a new key to update" : "Your API key"}
            </p>

            <div className="border-t pt-4">
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  {customModel ? (
                    <Input
                      label="Model Name"
                      placeholder="e.g., qwen-vl-max"
                      value={modelName}
                      onChange={(e) => setModelName(e.target.value)}
                    />
                  ) : availableModels.length > 0 ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                      <select
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={modelName}
                        onChange={(e) => setModelName(e.target.value)}
                      >
                        <option value="">Select a model...</option>
                        {availableModels.map((m) => (
                          <option key={m.id} value={m.id}>{m.id}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <Input
                      label="Model Name"
                      placeholder="e.g., qwen-vl-max"
                      value={modelName}
                      onChange={(e) => setModelName(e.target.value)}
                    />
                  )}
                </div>
                <Button
                  variant="secondary"
                  onClick={handleFetchModels}
                  disabled={isFetchingModels || !visionApiUrl}
                >
                  {isFetchingModels ? "Fetching..." : "Fetch Models"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCustomModel(!customModel);
                    if (!customModel) setAvailableModels([]);
                  }}
                >
                  {customModel ? "Use List" : "Custom"}
                </Button>
              </div>
              {fetchModelsMessage && (
                <p className="text-sm text-gray-500 mt-2">{fetchModelsMessage}</p>
              )}
              <p className="text-sm text-gray-500 -mt-2">
                {customModel ? "Enter model name manually" : "Fetch available models from your API server"}
              </p>
            </div>

            <div className="flex gap-3 items-center">
              <Button
                onClick={handleSave}
                disabled={isSaving || !canSave}
              >
                {isSaving ? "Saving..." : "Save Configuration"}
              </Button>

              {status?.configured && (
                <Button
                  variant="secondary"
                  onClick={handleTest}
                  disabled={testStatus === "testing"}
                >
                  {testStatus === "testing" ? (
                    <>
                      <span className="mr-2">Testing...</span>
                      <span className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
                    </>
                  ) : (
                    "Test Connection"
                  )}
                </Button>
              )}
            </div>

            {saveMessage && (
              <div
                className={`p-3 rounded-lg text-sm ${
                  saveMessage.type === "success"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {saveMessage.text}
              </div>
            )}

            {testMessage && (
              <div
                className={`p-3 rounded-lg text-sm ${
                  testStatus === "success"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {testStatus === "success" && <span className="mr-2">✓</span>}
                {testStatus === "error" && <span className="mr-2">✗</span>}
                {testMessage}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="font-semibold text-lg mb-4">About</h3>
        <div className="text-gray-600 text-sm space-y-2">
          <p>Home Inventory v0.1.0</p>
          <p>A web app to track your household inventory and manage stock.</p>
          <p className="text-gray-400">
            Built with Next.js, React, Tailwind CSS, and Prisma.
          </p>
        </div>
      </div>
    </div>
  );
}
