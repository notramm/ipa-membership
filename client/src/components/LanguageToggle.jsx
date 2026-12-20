import { useLanguage } from '../context/LanguageContext.jsx';

const LANG_OPTIONS = [
  { code: 'en', label: 'EN', aria: 'Switch language to English' },
  { code: 'hi', label: 'हिन्दी', aria: 'भाषा हिन्दी में बदलें' },
  { code: 'mr', label: 'मराठी', aria: 'भाषा मराठीत बदला' }
];

export default function LanguageToggle({ variant = 'light' }) {
  const { lang, setLang, t } = useLanguage();
  const isDark = variant === 'dark';

  return (
    <div
      role="group"
      aria-label={t('langSwitchAria')}
      data-testid="language-toggle"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.15rem',
        padding: '0.18rem 0.25rem',
        borderRadius: '999px',
        fontSize: '0.74rem',
        fontWeight: 600,
        fontFamily: 'var(--font-display)',
        border: isDark ? '1px solid rgba(196, 183, 115, 0.7)' : '1px solid var(--border)',
        background: isDark ? 'rgba(255, 255, 255, 0.12)' : 'var(--bg-subtle)',
        color: isDark ? '#ffffff' : 'var(--secondary)',
        whiteSpace: 'nowrap',
        flexShrink: 0
      }}
    >
      {LANG_OPTIONS.map((opt, idx) => {
        const active = lang === opt.code;
        return (
          <span key={opt.code} style={{ display: 'inline-flex', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setLang(opt.code)}
              aria-label={opt.aria}
              aria-pressed={active}
              data-testid={`lang-${opt.code}`}
              style={{
                background: active
                  ? (isDark ? 'rgba(255, 255, 255, 0.24)' : 'var(--secondary)')
                  : 'transparent',
                color: active
                  ? '#ffffff'
                  : (isDark ? 'rgba(255, 255, 255, 0.78)' : 'var(--secondary)'),
                border: 'none',
                borderRadius: '999px',
                padding: '0.18rem 0.5rem',
                fontSize: 'inherit',
                fontWeight: active ? 700 : 500,
                fontFamily: 'inherit',
                cursor: 'pointer',
                lineHeight: 1.2,
                transition: 'all 150ms ease-out'
              }}
            >
              {opt.label}
            </button>
            {idx < LANG_OPTIONS.length - 1 && (
              <span style={{ opacity: 0.35, padding: '0 0.08rem', userSelect: 'none' }} aria-hidden="true">|</span>
            )}
          </span>
        );
      })}
    </div>
  );
}
