export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { navy: { DEFAULT: '#102A56', 700: '#173a74', 900: '#0a1c3b' }, royal: { DEFAULT: '#1769D2', 600: '#1258b0' },
      gold: { DEFAULT: '#D4AF37', 600: '#b8962c' }, ink: '#17243A', mist: '#F5F7FB' },
    fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], display: ['Sora', 'Inter', 'sans-serif'] },
    boxShadow: { soft: '0 1px 2px rgba(16,42,86,.06), 0 8px 24px rgba(16,42,86,.08)' } } },
  plugins: [],
}
