import React from 'react';

const LOCATION_COLORS = {
  entrance:  '#22c55e',
  exit:      '#ef4444',
  elevator:  '#8b5cf6',
  stairs:    '#f59e0b',
  restroom:  '#06b6d4',
  reception: '#3b82f6',
  room:      '#64748b',
  other:     '#94a3b8',
};

export default function FloorMap({ locations = [], route = [], currentId, onSelect }) {
  const routeSet = new Set(route);

  const routeEdges = [];
  for (let i = 0; i < route.length - 1; i++) {
    const a = locations.find((l) => l._id === route[i]);
    const b = locations.find((l) => l._id === route[i + 1]);
    if (a && b) routeEdges.push({ x1: a.xCoordinate, y1: a.yCoordinate, x2: b.xCoordinate, y2: b.yCoordinate });
  }

  const totalLength = routeEdges.reduce((acc, e) => {
    const dx = e.x2 - e.x1, dy = e.y2 - e.y1;
    return acc + Math.sqrt(dx * dx + dy * dy);
  }, 0);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
      <svg viewBox="0 0 800 600" className="w-full h-auto" role="img" aria-label="Floor map">
        {/* Grid */}
        <g opacity="0.1">
          {Array.from({ length: 17 }, (_, i) => <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="600" stroke="#94a3b8" strokeWidth="1" />)}
          {Array.from({ length: 13 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 50} x2="800" y2={i * 50} stroke="#94a3b8" strokeWidth="1" />)}
        </g>

        {/* All connections */}
        {locations.map((loc) =>
          (loc.connections || []).map((conn) => {
            const target = locations.find((l) => l._id === (conn.locationId?._id || conn.locationId));
            if (!target) return null;
            return <line key={`${loc._id}-${target._id}`} x1={loc.xCoordinate} y1={loc.yCoordinate} x2={target.xCoordinate} y2={target.yCoordinate} stroke="#cbd5e1" strokeWidth="2" />;
          })
        )}

        {/* Route path */}
        {routeEdges.map((e, i) => (
          <line key={`route-${i}`} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
            stroke="#3b82f6" strokeWidth="4" strokeLinecap="round"
            strokeDasharray={totalLength} strokeDashoffset={totalLength}
            className="route-path" style={{ animationDelay: `${i * 0.1}s` }} />
        ))}

        {/* Location nodes */}
        {locations.map((loc) => {
          const isOnRoute = routeSet.has(loc._id);
          const isCurrent = loc._id === currentId;
          const isStart   = route[0] === loc._id;
          const isEnd     = route[route.length - 1] === loc._id;
          const color     = LOCATION_COLORS[loc.type] || LOCATION_COLORS.other;
          return (
            <g key={loc._id} transform={`translate(${loc.xCoordinate},${loc.yCoordinate})`}
              onClick={() => onSelect && onSelect(loc)} style={{ cursor: onSelect ? 'pointer' : 'default' }}>
              {isCurrent && (
                <circle r="18" fill={color} opacity="0.2">
                  <animate attributeName="r" values="14;22;14" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.3;0;0.3" dur="2s" repeatCount="indefinite" />
                </circle>
              )}
              <circle r={isOnRoute ? 12 : 10}
                fill={isCurrent ? '#f97316' : isStart || isEnd ? '#1d4ed8' : isOnRoute ? color : '#94a3b8'}
                stroke="white" strokeWidth="2.5" />
              <text textAnchor="middle" dominantBaseline="central" fontSize="8" fill="white" fontWeight="bold" pointerEvents="none">
                {loc.type === 'elevator' ? 'E' : loc.type === 'stairs' ? '↑' : loc.type === 'entrance' ? 'IN' : loc.type === 'exit' ? 'OUT' : ''}
              </text>
              <text y="20" textAnchor="middle" fontSize="10"
                fill="#1e293b" fontWeight={isOnRoute ? '700' : '500'}
                stroke="white" strokeWidth="3" paintOrder="stroke" pointerEvents="none">
                {loc.name.length > 14 ? loc.name.slice(0, 13) + '…' : loc.name}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap gap-3 px-4 py-2 border-t border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-900/80 text-xs">
        {Object.entries(LOCATION_COLORS).map(([type, color]) => (
          <span key={type} className="flex items-center gap-1 capitalize text-gray-600 dark:text-gray-300">
            <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: color }} />{type}
          </span>
        ))}
      </div>
    </div>
  );
}
