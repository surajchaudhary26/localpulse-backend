import React, { useState } from 'react';
import { identifyPlant } from '../services/recognitionService.js';
import { sendChatMessage } from '../services/chatService.js';

// Main dashboard experience:
// - Upload herb image and show recognition result
// - Chat about the currently identified herb with conversational history
function DashboardPage() {
  const [theme, setTheme] = useState('light');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [identifying, setIdentifying] = useState(false);
  const [identifyError, setIdentifyError] = useState('');
  const [herbResult, setHerbResult] = useState(null);
  const [currentHerbSessionId, setCurrentHerbSessionId] = useState(null);

  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatError, setChatError] = useState('');
  const [sending, setSending] = useState(false);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    // Hook into a real theme system later
  };

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setIdentifying(true);
    setIdentifyError('');
    setHerbResult(null);
    setCurrentHerbSessionId(null);
    setMessages([]);

    try {
      const result = await identifyPlant(file);
      setHerbResult(result);
      // Start a new herb-specific chat session using the backend history id.
      if (result?.historyId) {
        setCurrentHerbSessionId(result.historyId);
      }
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to identify plant. Please try again.';
      setIdentifyError(message);
    } finally {
      setIdentifying(false);
    }
  };

  const currentHerbName =
    herbResult?.herbDetails?.name || herbResult?.plantName || 'Unknown herb';

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const question = chatInput.trim();
    setChatInput('');
    setChatError('');

    const userMessage = { id: Date.now().toString(), role: 'user', content: question };
    const pendingAssistant = {
      id: `${Date.now().toString()}-assistant`,
      role: 'assistant',
      content: 'Thinking…',
      pending: true,
    };

    setMessages((prev) => [...prev, userMessage, pendingAssistant]);
    setSending(true);

    try {
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await sendChatMessage({
        herbName: currentHerbName,
        herbDetails: herbResult?.herbDetails || null,
        history: historyPayload,
        question,
      });

      const text = response?.response || 'No response received.';

      setMessages((prev) =>
        prev.map((m) =>
          m.id === pendingAssistant.id
            ? {
                ...m,
                content: text,
                pending: false,
              }
            : m,
        ),
      );
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to send message. Please try again.';
      setChatError(message);
      setMessages((prev) => prev.filter((m) => m.id !== pendingAssistant.id));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Top bar (right side controls) */}
      <div className="flex items-center justify-end gap-3 border-b border-slate-200 bg-white px-6 py-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50"
        >
          <span className="h-4 w-4 rounded-full bg-slate-900" />
          <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
        </button>
      </div>

      {/* Main content area */}
      <div className="flex-1 overflow-y-auto px-4 pb-32 pt-4 sm:px-6 sm:pt-6">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
          {/* Image upload + result */}
          <section className="grid gap-6 md:grid-cols-2">
            {/* Upload area */}
            <div className="flex flex-col gap-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Upload
              </h2>
              <div className="flex flex-1 items-center justify-center">
                <label className="flex h-52 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-center text-sm text-slate-600 transition-colors hover:border-emerald-400 hover:bg-emerald-50/40 sm:h-60">
                  <span className="mb-2 text-xs font-medium text-slate-700">
                    Drop an image or click to upload
                  </span>
                  <span className="text-[11px] text-slate-500">
                    JPG, PNG, or WEBP up to 5MB
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              </div>
              {identifyError && (
                <p className="text-xs text-red-600">{identifyError}</p>
              )}
              {identifying && (
                <p className="text-xs text-slate-500">Identifying herb…</p>
              )}
            </div>

            {/* Herb result */}
            <div className="flex flex-col gap-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Result
              </h2>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
                {identifying && !herbResult ? (
                  <div className="space-y-4 animate-pulse">
                    <div className="flex gap-3">
                      <div className="h-16 w-16 rounded-lg bg-slate-100" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-32 rounded-full bg-slate-100" />
                        <div className="h-3 w-24 rounded-full bg-slate-100" />
                        <div className="h-3 w-16 rounded-full bg-slate-100" />
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      {Array.from({ length: 4 }).map((_, idx) => (
                        <div key={idx} className="h-3 w-full rounded-full bg-slate-100" />
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mb-3 flex gap-3">
                      <div className="h-16 w-16 overflow-hidden rounded-lg bg-emerald-50">
                        {imagePreview && (
                          // eslint-disable-next-line jsx-a11y/img-redundant-alt
                          <img
                            src={imagePreview}
                            alt="Uploaded herb image"
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {herbResult?.herbDetails?.name ||
                            herbResult?.plantName ||
                            'Herb name will appear here'}
                        </div>
                        <div className="text-xs text-slate-500 italic">
                          {herbResult?.plantName || 'Scientific name'}
                        </div>
                        <div className="mt-1 text-xs text-emerald-700">
                          Score:{' '}
                          {typeof herbResult?.confidence === 'number'
                            ? herbResult.confidence.toFixed(2)
                            : '—'}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="font-semibold text-slate-800">Uses: </span>
                        <span className="text-slate-600">
                          {herbResult?.herbDetails?.benefits ||
                            'To be determined after recognition.'}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">Benefits: </span>
                        <span className="text-slate-600">
                          {herbResult?.herbDetails?.benefits ||
                            'Will appear here once available.'}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">Description: </span>
                        <span className="text-slate-600">
                          {herbResult?.herbDetails?.description ||
                            'Short description of the herb will be shown here once identified.'}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">Region: </span>
                        <span className="text-slate-600">
                          {herbResult?.herbDetails?.region || 'Region data will appear here.'}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">Precautions: </span>
                        <span className="text-slate-600">
                          {herbResult?.herbDetails?.precautions ||
                            'Safety notes and precautions about this herb will be listed here.'}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Chat messages */}
          <section className="mt-4">
            <div className="mx-auto max-w-5xl space-y-2">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {chatError && (
                <p className="text-xs text-red-600">{chatError}</p>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Chatbox fixed at bottom */}
      <div className="fixed bottom-0 right-0 left-0 md:left-64 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Ask anything about this herb"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (!sending) handleSendMessage();
                }
              }}
              className="w-full rounded-full border border-slate-200 px-4 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <button
            type="button"
            onClick={handleSendMessage}
            disabled={sending}
            className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {sending ? 'Sending…' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;

