'use client';

import React from 'react';
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps';
import { useTheme } from 'next-themes';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface Location {
  id: string;
  name: string;
  coordinates: [number, number]; // [longitude, latitude]
  isActive: boolean;
}

const locations: Location[] = [
  { id: 'taiwan', name: 'TaiwanSemi Corp', coordinates: [120.9605, 23.6978], isActive: true },
  { id: 'shenzhen', name: 'Shenzhen PCB Co', coordinates: [114.0579, 22.5431], isActive: false },
  { id: 'vietnam', name: 'Vietnam Circuit Ltd', coordinates: [106.6297, 10.8231], isActive: false },
  { id: 'japan', name: 'Japan MEMS', coordinates: [139.6917, 35.6895], isActive: false },
];

export function GlobalRiskMap() {
  const { theme } = useTheme();

  const mapColor = theme === 'dark' ? '#1e293b' : '#e2e8f0';
  const mapBorderColor = theme === 'dark' ? '#0f172a' : '#cbd5e1';

  return (
    <div className="w-full h-full relative flex items-center justify-center bg-transparent">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          scale: 450,
          center: [115, 22] // [longitude, latitude] centered near Taiwan/Shenzhen
        }}
        width={800}
        height={400}
        style={{ width: "100%", height: "100%" }}
      >
        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill={mapColor}
                stroke={mapBorderColor}
                strokeWidth={0.5}
                style={{
                  default: { outline: "none" },
                  hover: { fill: theme === 'dark' ? '#334155' : '#cbd5e1', outline: "none" },
                  pressed: { outline: "none" },
                }}
              />
            ))
          }
        </Geographies>

        {locations.map(({ id, name, coordinates, isActive }) => (
          <Marker key={id} coordinates={coordinates}>
            <circle
              r={4}
              fill={isActive ? '#ef4444' : '#3b82f6'}
              stroke="#ffffff"
              strokeWidth={1}
            />
            {isActive && (
              <circle
                r={12}
                fill="#ef4444"
                opacity={0.3}
                className="animate-ping"
              />
            )}
            <text
              textAnchor="middle"
              y={-14}
              style={{
                fontFamily: "system-ui",
                fill: theme === 'dark' ? '#e2e8f0' : '#1e293b',
                fontSize: "12px",
                fontWeight: "bold",
                pointerEvents: "none"
              }}
            >
              {name}
            </text>
          </Marker>
        ))}
      </ComposableMap>
    </div>
  );
}
