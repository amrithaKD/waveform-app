import React, { useState, useMemo } from "react";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from "recharts";

// Base data
const baseData = [
  { time: 0, speed: 10 },
  { time: 1, speed: 20 },
  { time: 2, speed: 15 },
  { time: 3, speed: 30 },
  { time: 4, speed: 25 }
];

export default function WaveformChart() {
  const [alignTime, setAlignTime] = useState(0);
  const [mode, setMode] = useState("difference"); // difference | cumulative | normalized
  const [axisSide, setAxisSide] = useState("right");

  // 🔹 ZEROING + DERIVED FUNCTIONS
  const data = useMemo(() => {
    const alignPoint = baseData.find(d => d.time === alignTime) || baseData[0];
    const zeroValue = alignPoint.speed;

    let cumulative = 0;

    return baseData.map((d, i) => {
      const zeroed = d.speed - zeroValue;

      let derived = 0;

      if (mode === "difference") {
        derived = i === 0 ? 0 : d.speed - baseData[i - 1].speed;
      } else if (mode === "cumulative") {
        cumulative += d.speed;
        derived = cumulative;
      } else if (mode === "normalized") {
        const max = Math.max(...baseData.map(x => x.speed));
        derived = d.speed / max;
      }

      return {
        ...d,
        zeroed,
        derived
      };
    });
  }, [alignTime, mode]);

  // 🔹 CLICK HANDLER (DRAG / SELECT ALIGN)
  const handleClick = (e) => {
    if (e && e.activeLabel !== undefined) {
      setAlignTime(e.activeLabel);
    }
  };

  return (
    <div>
      <h2>Waveform Chart - Advanced Features</h2>

      {/* 🔹 UI CONTROLS */}
      <div style={{ marginBottom: 20 }}>
        <label>Derived Mode: </label>
        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="difference">Difference</option>
          <option value="cumulative">Cumulative</option>
          <option value="normalized">Normalized</option>
        </select>

        <label style={{ marginLeft: 20 }}>Axis Side: </label>
        <select value={axisSide} onChange={(e) => setAxisSide(e.target.value)}>
          <option value="right">Right</option>
          <option value="left">Left</option>
        </select>
      </div>

      {/* 🔹 CHART */}
      <ComposedChart
        width={800}
        height={400}
        data={data}
        onClick={handleClick}
      >
        <CartesianGrid stroke="#ccc" />

        <XAxis dataKey="time" />

        {/* Primary Axis */}
        <YAxis yAxisId="left" />

        {/* Dynamic Axis */}
        <YAxis
          yAxisId="dynamic"
          orientation={axisSide}
        />

        <Tooltip />
        <Legend />

        {/* 🔹 ZERO LINE */}
        <ReferenceLine y={0} stroke="black" />

        {/* 🔹 DRAGGABLE ALIGNMENT LINE */}
        <ReferenceLine
          x={alignTime}
          stroke="green"
          strokeWidth={2}
          label="Align"
        />

        {/* 🔹 ORIGINAL SIGNAL */}
        <Line
          yAxisId="left"
          type="monotone"
          dataKey="speed"
          stroke="blue"
          name="Speed"
        />

        {/* 🔹 ZEROED SIGNAL */}
        <Line
          yAxisId="left"
          type="monotone"
          dataKey="zeroed"
          stroke="orange"
          name="Zeroed"
        />

        {/* 🔹 DERIVED SIGNAL */}
        <Line
          yAxisId="dynamic"
          type="monotone"
          dataKey="derived"
          stroke="red"
          name="Derived"
        />

        {/* 🔹 BAR OVERLAY */}
        <Bar
          yAxisId="dynamic"
          dataKey="derived"
          fill="rgba(255,0,0,0.3)"
        />
      </ComposedChart>
    </div>
  );
}
