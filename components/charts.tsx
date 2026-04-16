"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

type DataPoint = Record<string, string | number>;

const axisStyle = {
  stroke: "#94a3b8",
  fontSize: 12
};

export function TrendAreaChart({
  data,
  dataKey,
  color,
  label
}: {
  data: DataPoint[];
  dataKey: string;
  color: string;
  label: string;
}) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.45} />
              <stop offset="95%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="date" tick={axisStyle} tickLine={false} axisLine={false} />
          <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: "#020617",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 16
            }}
            labelStyle={{ color: "#cbd5e1" }}
          />
          <Area type="monotone" dataKey={dataKey} name={label} stroke={color} fill={`url(#gradient-${dataKey})`} strokeWidth={3} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DualLineChart({
  data,
  leftKey,
  rightKey,
  leftLabel,
  rightLabel
}: {
  data: DataPoint[];
  leftKey: string;
  rightKey: string;
  leftLabel: string;
  rightLabel: string;
}) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="date" tick={axisStyle} tickLine={false} axisLine={false} />
          <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: "#020617",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 16
            }}
          />
          <Line type="monotone" dataKey={leftKey} name={leftLabel} stroke="#34d399" strokeWidth={3} dot={false} />
          <Line type="monotone" dataKey={rightKey} name={rightLabel} stroke="#fbbf24" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
