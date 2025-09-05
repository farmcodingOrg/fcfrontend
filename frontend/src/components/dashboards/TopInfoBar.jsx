import React, { useEffect, useState } from 'react';

const TopInfoBar = ({ status, weather, location, time }) => {
  const [infoIndex, setInfoIndex] = useState(0);
  const rotatingItems = [
    { icon: '🌡️', label: '외부 온도', value: weather.temperature ? `${weather.temperature}°C` : '...' },
    { icon: '💧', label: '외부 습도', value: weather.humidity ? `${weather.humidity}%` : '...' },
    { icon: '🌤️', label: '날씨', value: weather.description || '...' },
    { icon: '🌡️', label: '내부 온도', value: status.temperature !== undefined ? `${status.temperature}°C` : '...' },
    { icon: '💧', label: '내부 습도', value: status.humidity !== undefined ? `${status.humidity}%` : '...' },
    { icon: '🌱', label: '토양 습도', value: status.soil_moisture !== undefined ? `${status.soil_moisture}` : '...' },
    { icon: '💨', label: 'CO₂', value: status.co2 !== undefined ? `${status.co2}ppm` : '...' },
    { icon: '💡', label: '조도', value: status.lux !== undefined ? `${status.lux}lx` : '...' },
  ];

  useEffect(() => {
    const interval = setInterval(() => setInfoIndex(prev => (prev + 1) % rotatingItems.length), 4000);
    return () => clearInterval(interval);
  }, [rotatingItems.length]);

  return (
    <div className="bg-light-panel dark:bg-dark-panel shadow-md p-3 px-6 flex justify-between items-center flex-wrap gap-4 animate-fadeInDown">
      <div className="flex gap-6 items-center text-sm md:text-base">
        <div>
          📍 <span className="font-semibold">지역:</span>{' '}
          <span className="text-primary">{location}</span>
        </div>
        <div>
          ⏰ <span className="font-semibold">시간:</span>{' '}
          <span className="text-primary">{time.toLocaleTimeString('ko-KR')}</span>
        </div>
      </div>
      <div className="text-sm md:text-base min-w-[220px] text-right transition-opacity duration-300">
        {rotatingItems[infoIndex].icon}{' '}
        <span className="font-semibold">{rotatingItems[infoIndex].label}:</span>{' '}
        <span className="text-primary font-bold">{rotatingItems[infoIndex].value}</span>
      </div>
    </div>
  );
};

export default TopInfoBar;
