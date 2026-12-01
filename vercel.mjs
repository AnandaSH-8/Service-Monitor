const origin = process.env.RENDER_API_ORIGIN || 'https://service-monitor-hghl.onrender.com';
if (!origin.startsWith('https://')) {
  throw new Error('Set RENDER_API_ORIGIN to the public HTTPS URL of the Render web service.');
}

export const config = {
  framework: 'vite',
  installCommand: 'npm ci --include=dev',
  buildCommand: 'npm run build',
  outputDirectory: 'dist',
  rewrites: [{ source: '/api/usage', destination: new URL('/api/usage', origin).href }],
};
