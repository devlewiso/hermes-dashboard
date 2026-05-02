"use client";

import { useState, useEffect, useRef } from "react";

type LogLevel = "info" | "warn" | "error";

type AudioFile = {
  id: string;
  name: string;
  text: string;
  date: string;
  duration?: number;
};

type ChatMsg = {
  role: "user" | "tar";
  text: string;
  time: string;
};

type LogEntry = {
  time: string;
  level: LogLevel;
  msg: string;
};

const n = () =>
  new Date().toLocaleTimeString("es-GT", { hour12: false });

const uid = () => Math.random().toString(36).slice(2, 9);

const INITIAL_LOGS: LogEntry[] = [
  { time: n(), level: "info", msg: "Hermes gateway iniciado (Telegram)" },
  { time: n(), level: "info", msg: "Ollama conectado en 10.0.0.70:11434" },
  { time: n(), level: "info", msg: "Modelo activo: kimi-k2.6:cloud" },
];

export default function Dashboard() {
  const [chat, setChat] = useState<ChatMsg[]>([
    {
      role: "tar",
      text: "Hola perro. Soy TAR. ¿Qué onda?",
      time: n(),
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [audioFiles, setAudioFiles] = useState<AudioFile[]>([]);
  const [nowPlaying, setNowPlaying] = useState<string | null>(null);
  const [playerProgress, setPlayerProgress] = useState(0);
  const [playerDuration, setPlayerDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [ttsText, setTtsText] = useState("");
  const [ttsLoading, setTtsLoading] = useState(false);

  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setUptime((u) => u + 1), 1000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg: ChatMsg = { role: "user", text: chatInput, time: n() };
    setChat((c) => [...c, userMsg]);
    setChatInput("");
    setChatLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    const tarMsg: ChatMsg = {
      role: "tar",
      text: "Perro, esto es un demo. Conectame al webhook real y te respondo de verdad.",
      time: n(),
    };
    setChat((c) => [...c, tarMsg]);
    setChatLoading(false);
  };

  const generateTTS = async () => {
    if (!ttsText.trim() || ttsLoading) return;
    setTtsLoading(true);
    await new Promise((r) => setTimeout(r, 2000));
    const newAudio: AudioFile = {
      id: uid(),
      name: `tts_${uid()}.mp3`,
      text: ttsText,
      date: new Date().toISOString(),
      duration: 3.5,
    };
    setAudioFiles((f) => [newAudio, ...f]);
    const logEntry: LogEntry = {
      time: n(),
      level: "info",
      msg: `Audio generado: ${newAudio.name}`,
    };
    setLogs((l) => [logEntry, ...l].slice(0, 50));
    setTtsLoading(false);
    setTtsText("");
  };

  const playAudio = (file: AudioFile) => {
    if (nowPlaying === file.id) {
      if (progressRef.current) clearInterval(progressRef.current);
      setIsPlaying(false);
      setNowPlaying(null);
      return;
    }
    setNowPlaying(file.id);
    setIsPlaying(true);
    setPlayerProgress(0);
    setPlayerDuration(file.duration || 3.5);
    if (progressRef.current) clearInterval(progressRef.current);
    progressRef.current = setInterval(() => {
      setPlayerProgress((p) => {
        if (p >= (file.duration || 3.5)) {
          if (progressRef.current) clearInterval(progressRef.current);
          setIsPlaying(false);
          setNowPlaying(null);
          return 0;
        }
        return p + 0.1;
      });
    }, 100);
  };

  const downloadAudio = (file: AudioFile) => {
    const blob = new Blob([`mock audio data for ${file.name}`], {
      type: "audio/mpeg",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
    const logEntry: LogEntry = {
      time: n(),
      level: "info",
      msg: `Descargado: ${file.name}`,
    };
    setLogs((l) => [logEntry, ...l]);
  };

  const deleteAudio = (id: string) => {
    setAudioFiles((f) => f.filter((a) => a.id !== id));
    if (nowPlaying === id) {
      if (progressRef.current) clearInterval(progressRef.current);
      setIsPlaying(false);
      setNowPlaying(null);
    }
  };

  const workspaceFiles = [
    { name: "sinapsis-explorer.zip", size: "24.5 MB", type: "zip" },
    { name: "hermes-dashboard.zip", size: "18.2 MB", type: "zip" },
    { name: "config.yaml", size: "4.2 KB", type: "config" },
    { name: "env_backup.sh", size: "1.1 KB", type: "script" },
    { name: "neuron.svg", size: "8.4 KB", type: "image" },
  ];

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[rgba(0,0,0,0.06)]">
        <div className="max-w-[1400px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#5e6ad2] flex items-center justify-center text-white font-bold text-sm">
              T
            </div>
            <div>
              <h1 className="text-[15px] font-semibold text-[#111113]">
                Hermes Dashboard
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-[#8a8f98]">
                <span className="status-dot text-[#27a644]"></span>
                En línea
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6 text-[13px]">
            <div className="text-[#6b6f76]">
              Uptime:{" "}
              <span className="font-mono text-[#111113]">
                {Math.floor(uptime / 3600)
                  .toString()
                  .padStart(2, "0")}
                :
                {Math.floor((uptime % 3600) / 60)
                  .toString()
                  .padStart(2, "0")}
                :{(uptime % 60).toString().padStart(2, "0")}
              </span>
            </div>
            <div className="text-[#6b6f76]">
              Modelo:{" "}
              <span className="text-[#111113] font-medium">
                kimi-k2.6:cloud
              </span>
            </div>
            <div className="text-[#6b6f76]">
              Provider:{" "}
              <span className="text-[#111113] font-medium">Ollama .70</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT: CHAT + TTS */}
        <div className="lg:col-span-5 space-y-5">
          {/* CHAT */}
          <div className="card p-0 overflow-hidden h-[500px] flex flex-col">
            <div className="p-4 border-b border-[rgba(0,0,0,0.06)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[15px] font-semibold text-[#111113]">
                  Chat con TAR
                </span>
                <span className="text-[11px] text-[#8a8f98] bg-[rgba(0,0,0,0.03)] px-2 py-0.5 rounded-full">
                  kimi-k2.6
                </span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
              {chat.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-xl text-[13px] leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#5e6ad2] text-white rounded-tr-sm"
                        : "bg-[rgba(0,0,0,0.03)] text-[#111113] rounded-tl-sm"
                    }`}
                  >
                    <p>{msg.text}</p>
                    <div
                      className={`text-[10px] mt-1 ${
                        msg.role === "user"
                          ? "text-white/60"
                          : "text-[#8a8f98]"
                      }`}
                    >
                      {msg.time}
                    </div>
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-[rgba(0,0,0,0.03)] p-3 rounded-xl rounded-tl-sm flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-[#5e6ad2] rounded-full animate-bounce"></div>
                    <div
                      className="w-1.5 h-1.5 bg-[#5e6ad2] rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-1.5 h-1.5 bg-[#5e6ad2] rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="p-3 border-t border-[rgba(0,0,0,0.06)]">
              <div className="flex gap-2">
                <input
                  className="input flex-1 text-[13px]"
                  placeholder="Escribe un mensaje..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendChat()}
                />
                <button
                  className="btn"
                  onClick={sendChat}
                  disabled={chatLoading || !chatInput.trim()}
                >
                  Enviar
                </button>
              </div>
            </div>
          </div>

          {/* TTS */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[14px] font-semibold text-[#111113]">
                Generar Audio
              </h3>
              <span className="text-[11px] text-[#8a8f98]">ElevenLabs</span>
            </div>
            <textarea
              className="input mb-3 h-20 text-[13px] resize-none"
              placeholder="Escribe el texto para convertir a voz..."
              value={ttsText}
              onChange={(e) => setTtsText(e.target.value)}
            />
            <button
              className="btn w-full"
              onClick={generateTTS}
              disabled={ttsLoading || !ttsText.trim()}
            >
              {ttsLoading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Generando...
                </>
              ) : (
                "Generar Voz"
              )}
            </button>
          </div>
        </div>

        {/* CENTER: WORKSPACE + AUDIO FILES */}
        <div className="lg:col-span-4 space-y-5">
          {/* WORKSPACE */}
          <div className="card p-0 overflow-hidden">
            <div className="p-4 border-b border-[rgba(0,0,0,0.06)] flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-[#111113]">
                Workspace Files
              </h3>
              <span className="text-[11px] text-[#8a8f98]">
                {workspaceFiles.length} archivos
              </span>
            </div>
            <div className="divide-y divide-[rgba(0,0,0,0.04)] max-h-[300px] overflow-y-auto scrollbar-hide">
              {workspaceFiles.map((f, i) => (
                <div
                  key={i}
                  className="p-3 flex items-center justify-between hover:bg-[rgba(0,0,0,0.02)] transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[rgba(0,0,0,0.03)] flex items-center justify-center text-[16px]">
                      {f.type === "zip"
                        ? "📦"
                        : f.type === "config"
                        ? "⚙️"
                        : f.type === "script"
                        ? "🔧"
                        : f.type === "image"
                        ? "🖼️"
                        : "📄"}
                    </div>
                    <div>
                      <div className="text-[13px] font-medium text-[#111113]">
                        {f.name}
                      </div>
                      <div className="text-[11px] text-[#8a8f98]">
                        {f.size}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="btn-ghost">⬇</button>
                    <button className="btn-ghost text-[#e5484d]">🗑</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AUDIO FILES */}
          <div className="card p-0 overflow-hidden">
            <div className="p-4 border-b border-[rgba(0,0,0,0.06)] flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-[#111113]">
                Audio Generado
              </h3>
              <span className="text-[11px] text-[#8a8f98]">
                {audioFiles.length} archivos
              </span>
            </div>
            {audioFiles.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-[#8a8f98]">
                No hay audios generados aún.
              </div>
            ) : (
              <div className="divide-y divide-[rgba(0,0,0,0.04)] max-h-[250px] overflow-y-auto scrollbar-hide">
                {audioFiles.map((f) => (
                  <div
                    key={f.id}
                    className={`p-3 flex items-center justify-between transition-colors ${
                      nowPlaying === f.id
                        ? "bg-[rgba(94,106,210,0.05)]"
                        : "hover:bg-[rgba(0,0,0,0.02)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <button
                        className="w-8 h-8 rounded-lg bg-[#5e6ad2] text-white flex items-center justify-center text-[12px]"
                        onClick={() => playAudio(f)}
                      >
                        {nowPlaying === f.id && isPlaying ? "⏸" : "▶"}
                      </button>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-[#111113] truncate">
                          {f.name}
                        </div>
                        <div className="text-[11px] text-[#8a8f98]">
                          {f.duration?.toFixed(1)}s
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        className="btn-ghost"
                        onClick={() => downloadAudio(f)}
                      >
                        ⬇
                      </button>
                      <button
                        className="btn-ghost text-[#e5484d]"
                        onClick={() => deleteAudio(f.id)}
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: STATS + LOGS */}
        <div className="lg:col-span-3 space-y-5">
          {/* STATS GRID */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: "💬", val: chat.length, label: "Mensajes" },
              { icon: "🎙", val: audioFiles.length, label: "Audios" },
              { icon: "📁", val: workspaceFiles.length, label: "Archivos" },
              { icon: "⚡", val: "99%", label: "Sistema" },
            ].map((s, i) => (
              <div key={i} className="card p-4 text-center">
                <div className="text-[24px] mb-1">{s.icon}</div>
                <div className="text-[20px] font-semibold text-[#111113]">
                  {s.val}
                </div>
                <div className="text-[11px] text-[#8a8f98] mt-1">
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* LOGS */}
          <div className="card p-0 overflow-hidden">
            <div className="p-4 border-b border-[rgba(0,0,0,0.06)] flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-[#111113]">
                Logs del Sistema
              </h3>
              <button
                className="text-[11px] text-[#5e6ad2] hover:underline"
                onClick={() => setLogs([])}
              >
                Limpiar
              </button>
            </div>
            <div className="p-4 max-h-[300px] overflow-y-auto scrollbar-hide space-y-2">
              {logs.map((l, i) => (
                <div key={i} className="flex items-start gap-2 text-[12px]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                      l.level === "info"
                        ? "bg-[#27a644]"
                        : l.level === "warn"
                        ? "bg-[#e5a000]"
                        : "bg-[#e5484d]"
                    }`}
                  ></span>
                  <div className="min-w-0">
                    <span className="font-mono text-[#8a8f98] text-[10px]">
                      {l.time}
                    </span>
                    <p
                      className={`truncate ${
                        l.level === "error"
                          ? "text-[#e5484d]"
                          : l.level === "warn"
                          ? "text-[#e5a000]"
                          : "text-[#111113]"
                      }`}
                    >
                      {l.msg}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER AUDIO PLAYER */}
      {nowPlaying && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[rgba(0,0,0,0.08)] z-50">
          <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center gap-4">
            <button
              className="w-8 h-8 rounded-lg bg-[#5e6ad2] text-white flex items-center justify-center text-[12px]"
              onClick={() => {
                const file = audioFiles.find((f) => f.id === nowPlaying);
                if (file) playAudio(file);
              }}
            >
              {isPlaying ? "⏸" : "▶"}
            </button>
            <div className="flex-1">
              <div className="text-[13px] font-medium text-[#111113]">
                {audioFiles.find((f) => f.id === nowPlaying)?.name || "—"}
              </div>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[11px] font-mono text-[#8a8f98] w-10 text-right">
                  {playerProgress.toFixed(1)}s
                </span>
                <div className="flex-1 h-1 bg-[rgba(0,0,0,0.06)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#5e6ad2] rounded-full transition-all duration-100"
                    style={{
                      width: `${Math.min(
                        (playerProgress / playerDuration) * 100,
                        100
                      )}%`,
                    }}
                  ></div>
                </div>
                <span className="text-[11px] font-mono text-[#8a8f98] w-10">
                  {playerDuration.toFixed(1)}s
                </span>
              </div>
            </div>
            <button
              className="btn-ghost"
              onClick={() => {
                const file = audioFiles.find((f) => f.id === nowPlaying);
                if (file) downloadAudio(file);
              }}
            >
              ⬇
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
