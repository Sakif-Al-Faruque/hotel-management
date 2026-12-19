const paths = {
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  guests: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c0-4 2.5-6 6.5-6s6.5 2 6.5 6M15.5 4.5a3.3 3.3 0 0 1 0 6M18 14.5c2.3.8 3.5 2.7 3.5 5.5',
  size: 'M4 4h16v16H4zM8 12V8h4M16 12v4h-4',
  bed: 'M3 19v-6h18v6M3 16h18M5 13V6h14v7M8 13v-3h8v3',
  car: 'M3 17v-5l2.5-6h13l2.5 6v5zM3 12h18M5 17v2.5M19 17v2.5M6.5 14.5h2M15.5 14.5h2',
  bell: 'M4 17a8 8 0 0 1 16 0zM2.5 20h19M12 9V6M10 6h4',
  wifi: 'M2.5 9.5c5.5-5 13.5-5 19 0M6 13c3.5-3.2 8.5-3.2 12 0M9.3 16.3c1.6-1.4 3.8-1.4 5.4 0M12 19.5v.1',
  shirt: 'M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-1 2.5-7 2.5-8 0Z',
  cup: 'M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3v4M12.5 3v4',
  parking: 'M4 4h16v16H4zM10 17V7h3a3 3 0 0 1 0 6h-3',
  dining: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.5 1-4 4-4 7.5 0 2 1.5 3.5 4 3.5',
  pool: 'M2.5 17c2 2 4 2 6.3 0 2.2 2 4.2 2 6.4 0 2.3 2 4.3 2 6.3 0M8 14V5.5a2.5 2.5 0 0 1 5 0M16 14V5.5a2.5 2.5 0 0 1 5 0M8 9h8',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2',
  star: 'm12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',
  bookmark: 'M6 3.5h12V21l-6-4.5L6 21z',
  close: 'm6 6 12 12M18 6 6 18',
  left: 'm14.5 6-6 6 6 6',
  right: 'm9.5 6 6 6-6 6',
};

// The icons the admin can choose for a service
export const SERVICE_ICONS = {
  bell: 'Service bell', car: 'Car', wifi: 'Wifi', shirt: 'Laundry', cup: 'Cup', parking: 'Parking', dining: 'Dining',
  pool: 'Pool', bed: 'Bed', clock: 'Clock', guests: 'People', star: 'Star',
};

export default function Icon({ name, size = 24, filled = false }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor"
      strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name] || paths.star} />
    </svg>
  );
}
