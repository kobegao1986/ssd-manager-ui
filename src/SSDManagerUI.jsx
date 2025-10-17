import React, { useState, useEffect, useMemo } from "react";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";

// 模擬韌體 API
const firmwareAPI = {
  fetchControllerStatus: async () => {
    return new Promise((resolve) =>
      setTimeout(
        () =>
          resolve({
            temp: 40 + Math.random() * 15,
            power: 2 + Math.random() * 6,
            iops: 100000 + Math.floor(Math.random() * 20000),
            latency: 50 + Math.random() * 30,
          }),
        500
      )
    );
  },
  setPerformanceConfig: async (config) => {
    console.log("[FW API] Performance config applied:", config);
    return new Promise((resolve) =>
      setTimeout(() => resolve({ success: true }), 700)
    );
  },
};

export default function SSDManagerUI() {
  const [ctrlSpeed, setCtrlSpeed] = useState(1500);
  const [flashSpeed, setFlashSpeed] = useState(1200);
  const [ctrlFreq, setCtrlFreq] = useState(800);
  const [flashFreq, setFlashFreq] = useState(600);
  const [tempTarget, setTempTarget] = useState(55);
  const [powerLimit, setPowerLimit] = useState(5);
  const [mode, setMode] = useState("standard");

  const [telemetry, setTelemetry] = useState({ temp: 0, power: 0, iops: 0, latency: 0 });
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const timer = setInterval(async () => {
      const data = await firmwareAPI.fetchControllerStatus();
      setTelemetry(data);
      setHistory((prev) => [
        ...prev.slice(-19),
        { time: new Date().toLocaleTimeString(), temp: data.temp },
      ]);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const co2YearKg = useMemo(() => {
    const kWh = (powerLimit / 1000) * 8 * 365;
    const factor = 475;
    return ((kWh * factor) / 1000).toFixed(2);
  }, [powerLimit]);

  const handleApply = async () => {
    setStatus("⚡ 正在套用中...");
    const result = await firmwareAPI.setPerformanceConfig({
      ctrlSpeed,
      flashSpeed,
      ctrlFreq,
      flashFreq,
      tempTarget,
      powerLimit,
      mode,
    });
    if (result.success) setStatus("✅ 設定完成");
    else setStatus("❌ 套用失敗");
    setTimeout(() => setStatus(""), 2000);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto font-mono min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-gray-100">
      <header className="mb-6 border-b border-gray-600 pb-2 backdrop-blur-lg bg-white/5 rounded-lg p-4 shadow-lg">
        <h1 className="text-3xl font-extrabold text-cyan-400 drop-shadow-lg">SSD Manager Pro</h1>
        <p className="text-sm text-gray-400">專業級 SSD 韌體監控與優化工具</p>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="space-y-4">
          <div className="backdrop-blur-lg bg-white/10 rounded-xl p-4 border border-cyan-500 shadow-lg">
            <h2 className="font-bold text-cyan-300 mb-3">⚙️ 性能控制</h2>

            <label className="block text-sm">模式選擇</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full bg-gray-900 border border-cyan-500 rounded p-2 mb-3"
            >
              <option value="performance">高效能</option>
              <option value="standard">標準</option>
              <option value="powerSaving">省電</option>
            </select>

            <label className="block text-sm">控制器速度: {ctrlSpeed} MB/s</label>
            <input type="range" min="200" max="3000" step="50" value={ctrlSpeed} onChange={(e) => setCtrlSpeed(Number(e.target.value))} className="w-full accent-cyan-400" />

            <label className="block text-sm mt-2">閃存速度: {flashSpeed} MB/s</label>
            <input type="range" min="200" max="2500" step="50" value={flashSpeed} onChange={(e) => setFlashSpeed(Number(e.target.value))} className="w-full accent-cyan-400" />

            <label className="block text-sm mt-2">控制器頻率: {ctrlFreq} MHz</label>
            <input type="range" min="100" max="1500" step="10" value={ctrlFreq} onChange={(e) => setCtrlFreq(Number(e.target.value))} className="w-full accent-cyan-400" />

            <label className="block text-sm mt-2">閃存頻率: {flashFreq} MHz</label>
            <input type="range" min="100" max="1200" step="10" value={flashFreq} onChange={(e) => setFlashFreq(Number(e.target.value))} className="w-full accent-cyan-400" />

            <label className="block text-sm mt-2">溫度上限: {tempTarget} °C</label>
            <input type="range" min="20" max="85" value={tempTarget} onChange={(e) => setTempTarget(Number(e.target.value))} className="w-full accent-cyan-400" />

            <label className="block text-sm mt-2">功耗上限: {powerLimit} W</label>
            <input type="range" min="1" max="12" step="0.1" value={powerLimit} onChange={(e) => setPowerLimit(Number(e.target.value))} className="w-full accent-cyan-400" />

            <div className="mt-4 flex gap-3 items-center">
              <button onClick={handleApply} className="px-4 py-2 bg-cyan-400 text-black font-bold rounded-lg shadow-md hover:bg-cyan-300 transition">套用設定</button>
              {status && <span className="text-sm text-cyan-300">{status}</span>}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="backdrop-blur-lg bg-white/10 rounded-xl p-4 border border-green-400 shadow-lg">
            <h2 className="font-bold text-green-300 mb-2">📊 即時監控</h2>
            <p>溫度: <span className="font-bold text-green-400">{telemetry.temp.toFixed(1)} °C</span></p>
            <p>功耗: <span className="font-bold text-green-400">{telemetry.power.toFixed(2)} W</span></p>
            <p>IOPS: <span className="font-bold text-green-400">{telemetry.iops}</span></p>
            <p>延遲: <span className="font-bold text-green-400">{telemetry.latency.toFixed(1)} μs</span></p>
          </div>

          <div className="backdrop-blur-lg bg-white/10 rounded-xl p-4 border border-purple-400 shadow-lg">
            <h2 className="font-bold text-purple-300 mb-2">🌡️ 溫度曲線</h2>
            <LineChart width={400} height={200} data={history}>
              <Line type="monotone" dataKey="temp" stroke="#a78bfa" />
              <CartesianGrid stroke="#333" strokeDasharray="5 5" />
              <XAxis dataKey="time" hide />
              <YAxis domain={[30, 90]} />
              <Tooltip />
            </LineChart>
          </div>

          <div className="backdrop-blur-lg bg-white/10 rounded-xl p-4 border border-blue-400 shadow-lg">
            <h2 className="font-bold text-blue-300 mb-2">🌍 碳排放估算</h2>
            <p className="text-sm">年碳排放: <span className="font-bold text-blue-400">{co2YearKg} kgCO₂e</span></p>
            <p className="text-xs text-gray-400 mt-2">以每日 8 小時運作推估</p>
          </div>
        </section>
      </main>

      <footer className="mt-6 text-xs text-gray-500 border-t border-gray-700 pt-2">版本 3.0 — 高階專業 UI + 模擬韌體 API</footer>
    </div>
  );
}
