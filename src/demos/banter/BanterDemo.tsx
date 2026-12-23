import { useEffect, useRef, useState } from 'react';
import './banter.css';

/** Phone the app is drawn for. On a narrower screen the whole phone scales down, so nothing reflows. */
const W = 390;
/** As tall as fits under the page's own header, so the message box is on screen with the chat. */
const fitHeight = () => Math.max(500, Math.min(780, window.innerHeight - 200));

/**
 * The Banter Markets app itself, built from its own code to run on sample data in the browser
 * (web/demo in the banter-markets repo). It lives in public/demos/banter-markets.
 */
export default function BanterDemo() {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ scale: number; height: number }>();
  const [ready, setReady] = useState(false);
  // The frame is added after mounting, so a page reload always starts the demo at its first screen.
  useEffect(() => {
    const el = box.current!;
    const height = fitHeight(); // once: a phone's address bar sliding away must not resize the demo
    const fit = () => setSize({ scale: Math.min(1, el.clientWidth / W), height });
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div className="bnt" ref={box} style={{ height: size?.height ?? 640 }}>
      {!ready && <p className="bnt-wait">Opening Banter Markets…</p>}
      {size && (
        <iframe
          title="Banter Markets, running on sample data"
          src="/demos/banter-markets/index.html"
          width={W}
          height={Math.round(size.height / size.scale)}
          style={{ transform: `scale(${size.scale})`, opacity: ready ? 1 : 0 }}
          onLoad={() => setReady(true)}
          allow="clipboard-write"
        />
      )}
    </div>
  );
}
