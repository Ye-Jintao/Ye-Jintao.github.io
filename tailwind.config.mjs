import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg-body)',
        surface: 'var(--bg-card)',
        'card-hover': 'var(--bg-card-hover)',
        'muted-bg': 'var(--bg-block)',
        'code-bg': 'var(--bg-code)',
        'menu-bg': 'var(--bg-menu)',
        'menu-hover': 'var(--bg-menu-hover)',
        fg: 'var(--text-color)',
        'fg-secondary': 'var(--text-muted)',
        'fg-muted': 'var(--text-muted)',
        heading: 'var(--text-heading)',
        h1: 'var(--h1-color)',
        h2: 'var(--h2-color)',
        border: 'var(--border-light)',
        'border-strong': 'var(--border-color)',
        accent: 'var(--accent)',
        'accent-hover': 'var(--accent-hover)',
        'accent-soft': 'var(--accent-soft)',
        gold: 'var(--accent-gold)',
        link: 'var(--link-color)',
      },
      fontFamily: {
        sans: [
          '"LXGW Marker Gothic"',
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          'system-ui',
          'sans-serif',
        ],
        serif: [
          '"Zhuque Fangsong (technical preview)"',
          '"LXGW WenKai"',
          '"Noto Serif SC"',
          '"Source Han Serif SC"',
          '"Songti SC"',
          'Georgia',
          'serif',
        ],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [typography],
};
