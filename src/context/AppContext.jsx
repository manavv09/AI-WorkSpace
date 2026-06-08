/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [apiMode, setApiMode] = useState(localStorage.getItem('aether-api-mode') || 'mock');
  const [openaiKey, setOpenaiKey] = useState(localStorage.getItem('aether-key-openai') || '');
  const [hfKey, setHfKey] = useState(localStorage.getItem('aether-key-hf') || '');
  const [quotaUsed, setQuotaUsed] = useState(parseInt(localStorage.getItem('aether-quota-used') || '12', 10));
  const [activeTool, setActiveTool] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [customPalette, setCustomPalette] = useState(() => {
    const saved = localStorage.getItem('aether-custom-palette');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const quotaMax = 50;

  // Ensure dark mode is set on document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
  }, []);

  // Sync API settings
  useEffect(() => {
    localStorage.setItem('aether-api-mode', apiMode);
  }, [apiMode]);

  useEffect(() => {
    localStorage.setItem('aether-key-openai', openaiKey);
  }, [openaiKey]);

  useEffect(() => {
    localStorage.setItem('aether-key-hf', hfKey);
  }, [hfKey]);

  useEffect(() => {
    localStorage.setItem('aether-quota-used', quotaUsed);
  }, [quotaUsed]);

  // Sync custom palette variables
  useEffect(() => {
    if (customPalette && Array.isArray(customPalette) && customPalette.length >= 5) {
      const hexToSpaceRgb = (hex) => {
        let c = hex.replace('#', '');
        if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
        const r = parseInt(c.substr(0, 2), 16);
        const g = parseInt(c.substr(2, 2), 16);
        const b = parseInt(c.substr(4, 2), 16);
        return isNaN(r) || isNaN(g) || isNaN(b) ? null : `${r} ${g} ${b}`;
      };

      const baseRgb = hexToSpaceRgb(customPalette[0]);
      const surfRgb = hexToSpaceRgb(customPalette[1]);
      const primRgb = hexToSpaceRgb(customPalette[2]);
      const secRgb = hexToSpaceRgb(customPalette[3]);
      const textRgb = hexToSpaceRgb(customPalette[4]);

      if (baseRgb) {
        document.documentElement.style.setProperty('--bg-base', baseRgb);
        document.documentElement.style.setProperty('--bg-card', baseRgb);
      }
      if (surfRgb) {
        document.documentElement.style.setProperty('--bg-surface', surfRgb);
        const parts = surfRgb.split(' ').map(Number);
        const hoverParts = parts.map(c => Math.min(255, Math.max(0, c + 15)));
        document.documentElement.style.setProperty('--bg-surface-hover', hoverParts.join(' '));
      }
      if (primRgb) document.documentElement.style.setProperty('--accent-purple', primRgb);
      if (secRgb) {
        document.documentElement.style.setProperty('--accent-cyan', secRgb);
        document.documentElement.style.setProperty('--accent-pink', secRgb);
      }
      if (textRgb) {
        document.documentElement.style.setProperty('--text-primary', textRgb);
        const parts = textRgb.split(' ').map(Number);
        const mutedParts = parts.map(c => Math.round(c * 0.7));
        document.documentElement.style.setProperty('--text-muted', mutedParts.join(' '));
      }
      localStorage.setItem('aether-custom-palette', JSON.stringify(customPalette));
    } else {
      document.documentElement.style.removeProperty('--bg-base');
      document.documentElement.style.removeProperty('--bg-card');
      document.documentElement.style.removeProperty('--bg-surface');
      document.documentElement.style.removeProperty('--bg-surface-hover');
      document.documentElement.style.removeProperty('--accent-purple');
      document.documentElement.style.removeProperty('--accent-cyan');
      document.documentElement.style.removeProperty('--accent-pink');
      document.documentElement.style.removeProperty('--text-primary');
      document.documentElement.style.removeProperty('--text-muted');
      localStorage.removeItem('aether-custom-palette');
    }
  }, [customPalette]);

  // Toast System
  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const incrementQuota = () => {
    if (quotaUsed < quotaMax) {
      setQuotaUsed((prev) => prev + 1);
    } else {
      showToast('Daily compute quota limit reached. Please reset in Settings.', 'error');
    }
  };

  const resetQuota = () => {
    setQuotaUsed(0);
    showToast('Compute usage counts reset successfully', 'success');
  };

  return (
    <AppContext.Provider
      value={{
        apiMode,
        setApiMode,
        openaiKey,
        setOpenaiKey,
        hfKey,
        setHfKey,
        quotaUsed,
        quotaMax,
        incrementQuota,
        resetQuota,
        activeTool,
        setActiveTool,
        toasts,
        showToast,
        customPalette,
        setCustomPalette,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
