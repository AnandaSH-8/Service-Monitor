const paths = {
  database: 'M4 5c0-4 16-4 16 0s-16 4-16 0m0 0v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0',
  layers: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  calendar: 'M4 6h16v15H4zM8 3v6m8-6v6M4 11h16',
  search: 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  pulse: 'M2 13h5l3-9 4 16 3-10 2 3h3',
  traffic: 'M3 18v-6m6 6V6m6 12v-8m6 8V3',
  cost: 'M12 2v20m5-16H10a3.5 3.5 0 0 0 0 7h4a3.5 3.5 0 0 1 0 7H6',
  shield: 'm12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5l8-3Zm-3 10 2 2 4-5',
  card: 'M2 5h20v14H2zM2 10h20m-16 5h4',
  bell: 'M4 17h16l-2-3V9a6 6 0 0 0-12 0v5l-2 3Zm5 3c2 2 4 2 6 0',
  chart: 'M4 3v17h17M8 15v-4m5 4V6m5 9v-6',
  image: 'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5m-6-9h1',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20m-10-10c-6 5-6 15 0 20 6-5 6-15 0-20',
  book: 'M5 3h14v18H5zM8 8h8m-8 5h8',
  flag: 'M5 21V3m0 1c5-4 9 4 15 0v10c-6 4-10-4-15 0',
};

export function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
