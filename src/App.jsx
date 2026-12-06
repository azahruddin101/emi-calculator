import { FiMoon, FiSun } from 'react-icons/fi';
import { TbCalculator } from 'react-icons/tb';
import { useThemeStore } from './store/themeStore';
import { EmiCalculator } from './components/EmiCalculator';

function ThemeToggle() {
  const theme = useThemeStore((s) => s.theme);
  const toggle = useThemeStore((s) => s.toggle);
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggle}
      className="btn btn-ghost h-9 w-9 p-0"
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
    >
      {isDark ? <FiSun aria-hidden /> : <FiMoon aria-hidden />}
    </button>
  );
}

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-12 max-w-4xl sm:h-14 items-center justify-between px-4 sm:px-6">
          <span className="flex items-center gap-2 text-[15px] font-semibold text-fg">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-fg">
              <TbCalculator aria-hidden />
            </span>
            EMI Calculator
          </span>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 items-start px-3 py-3 sm:px-6 sm:py-16">
        <div className="w-full">
          <EmiCalculator />
        </div>
      </main>
    </div>
  );
}
