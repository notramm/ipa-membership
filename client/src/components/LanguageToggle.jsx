import { useLanguage } from '../context/LanguageContext.jsx';

export default function LanguageToggle({ variant = 'light' }) {
  const { lang, toggleLanguage, t } = useLanguage();
  const isDark = variant === 'dark';

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t('langSwitchAria')}
      data-testid="language-toggle"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.35rem',
        padding: '0.28rem 0.65rem',
        borderRadius: '999px',
        fontSize: '0.76rem',
        fontWeight: 600,
        fontFamily: 'var(--font-display)',
        cursor: 'pointer',
        border: isDark ? '1px solid rgba(196, 183, 115, 0.7)' : '1px solid var(--border)',
        background: isDark ? 'rgba(255, 255, 255, 0.12)' : 'var(--bg-subtle)',
        color: isDark ? '#ffffff' : 'var(--secondary)',
        whiteSpace: 'nowrap',
        transition: 'all 180ms ease-out',
        flexShrink: 0
      }}
    >
      <span style={{ opacity: lang === 'en' ? 1 : 0.68, textDecoration: lang === 'en' ? 'underline' : 'none', textUnderlineOffset: '2px' }}>
        EN
      </span>
      <span style={{ opacity: 0.45 }} aria-hidden="true">|</span>
      <span style={{ opacity: lang === 'hi' ? 1 : 0.75, textDecoration: lang === 'hi' ? 'underline' : 'none', textUnderlineOffset: '2px' }}>
        हिन्दी
      </span>
    </button>
  );
}
