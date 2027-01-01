import { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

import { Button } from './button';

type TauriWindow = {
  isFullscreen: () => Promise<boolean>;
  setFullscreen: (fullscreen: boolean) => Promise<void>;
};

async function getTauriWindow(): Promise<TauriWindow> {
  const { getCurrentWindow } = await import('@tauri-apps/api/window');
  return getCurrentWindow() as unknown as TauriWindow;
}

export function FullscreenToggle({ className }: { className?: string }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const window = await getTauriWindow();
        if (cancelled) return;
        setIsFullscreen(await window.isFullscreen());
        setAvailable(true);
      } catch {
        // Not running inside Tauri (e.g. a browser/dev preview): hide the control.
        if (!cancelled) setAvailable(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggle = async () => {
    try {
      const window = await getTauriWindow();
      const next = !(await window.isFullscreen());
      await window.setFullscreen(next);
      setIsFullscreen(next);
    } catch (error) {
      console.error('Fullscreen toggle failed:', error);
      setAvailable(false);
    }
  };

  if (!available) return null;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      aria-label={isFullscreen ? 'خروج از تمام صفحه' : 'تمام صفحه'}
      title={isFullscreen ? 'خروج از تمام صفحه' : 'راه اندازی تمام صفحه'}
      aria-pressed={isFullscreen}
      className={className}
    >
      {isFullscreen ? <Minimize2 className="size-5" /> : <Maximize2 className="size-5" />}
    </Button>
  );
}
