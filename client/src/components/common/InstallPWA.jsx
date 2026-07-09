import { useState, useEffect } from 'react';

/**
 * InstallPWA Component
 * Shows a floating install prompt when the browser fires the beforeinstallprompt event.
 * Green-themed (#22c55e), positioned at bottom-right.
 */
const InstallPWA = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if already installed (standalone mode)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      console.log('[PWA] App is already installed and running in standalone mode.');
      setIsInstalled(true);
      return;
    }

    let showTimer = null;

    const handleBeforeInstallPrompt = (e) => {
      // Prevent the default mini-infobar from appearing on mobile
      e.preventDefault();
      console.log('[PWA] beforeinstallprompt event fired — will show install button in 4s.');
      setDeferredPrompt(e);
      // Delay 4 seconds so the prompt doesn't block the hero CTA on first load
      showTimer = setTimeout(() => setShowPrompt(true), 4000);
    };

    const handleAppInstalled = () => {
      console.log('[PWA] App was successfully installed!');
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (showTimer) clearTimeout(showTimer);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    console.log('[PWA] Showing native install dialog...');
    deferredPrompt.prompt();

    const { outcome } = await deferredPrompt.userChoice;
    console.log(`[PWA] User install choice: ${outcome}`);

    if (outcome === 'accepted') {
      console.log('[PWA] User accepted the install prompt ✅');
    } else {
      console.log('[PWA] User dismissed the install prompt.');
    }

    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleClose = () => {
    console.log('[PWA] Install prompt closed by user.');
    setShowPrompt(false);
  };

  // Don't render if already installed or no prompt available
  if (isInstalled || !showPrompt) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        maxWidth: '320px',
        width: 'calc(100% - 48px)',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
        border: '1px solid #e5e7eb',
        overflow: 'hidden',
        animation: 'slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(120px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>

      {/* Green header bar */}
      <div
        style={{
          background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '22px' }}>🌿</span>
          <div>
            <p style={{ margin: 0, color: '#fff', fontWeight: 700, fontSize: '15px' }}>
              Install App
            </p>
            <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)', fontSize: '11px' }}>
              Online Nursery
            </p>
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={handleClose}
          aria-label="Close install prompt"
          style={{
            background: 'rgba(255,255,255,0.2)',
            border: 'none',
            borderRadius: '50%',
            width: '28px',
            height: '28px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: '16px',
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          ✕
        </button>
      </div>

      {/* Body */}
      <div style={{ padding: '14px 16px 16px' }}>
        <p style={{ margin: '0 0 14px', color: '#4b5563', fontSize: '13px', lineHeight: '1.5' }}>
          Add <strong>Online Nursery</strong> to your home screen for a faster, app-like experience — even offline!
        </p>

        {/* Install Button */}
        <button
          onClick={handleInstall}
          style={{
            width: '100%',
            padding: '11px',
            background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '10px',
            fontWeight: 700,
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'opacity 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
        >
          📲 Install Now — It&apos;s Free!
        </button>
      </div>
    </div>
  );
};

export default InstallPWA;
