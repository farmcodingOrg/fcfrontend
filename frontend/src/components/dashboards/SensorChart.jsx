import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const SensorChart = ({ data }) => {
  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-2xl p-4 w-full h-[300px]">
      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2">🌡️ 실시간 센서 데이터</h3>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart
          data={data}
          margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
          <XAxis dataKey="time" stroke="gray" fontSize={12} />
          <YAxis yAxisId="left" stroke="#e74c3c" fontSize={12} />
          <YAxis yAxisId="right" orientation="right" stroke="#27ae60" fontSize={12} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(30, 41, 59, 0.9)',
              borderColor: '#475569',
              borderRadius: '0.5rem',
            }}
            labelStyle={{ color: '#f1f5f9' }}
          />
          <Legend />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="Temperature"
            name="온도"
            stroke="#e74c3c"
            strokeWidth={2}
            dot={false}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="Humidity"
            name="습도"
            stroke="#3498db"
            strokeWidth={2}
            dot={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="Soil Moisture"
            name="토양습도"
            stroke="#27ae60"
            strokeWidth={2}
            dot={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="Lux"
            name="조도"
            stroke="#f1c40f"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SensorChart;
