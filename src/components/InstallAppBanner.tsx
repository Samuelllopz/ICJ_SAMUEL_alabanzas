import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import './InstallAppBanner.css';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'icj-alabanzas-pwa-dismissed';

const InstallAppBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) return;

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => setDeferredPrompt(null);

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <div className="pwa-install-banner" role="region" aria-label="Instalar aplicación">
      <img src="/logo-icj-media.jpg" alt="" className="pwa-banner-logo" />
      <div className="pwa-banner-text">
        <strong>Instalar Alabanzas ICJ</strong>
        <span>Acceso rápido en tu Android</span>
      </div>
      <button type="button" onClick={handleInstall} className="pwa-install-btn">
        <Download size={15} />
        <span>Instalar</span>
      </button>
      <button
        type="button"
        onClick={handleDismiss}
        className="pwa-close-btn"
        aria-label="Cerrar aviso"
      >
        <X size={16} />
      </button>
    </div>
  );
};

export default InstallAppBanner;
