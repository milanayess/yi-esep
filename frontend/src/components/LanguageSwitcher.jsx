import { useLanguage } from '../context/LanguageContext';

const LANGUAGES = [
  { code: 'ru', label: 'RU' },
  { code: 'ky', label: 'KG' },
  { code: 'en', label: 'EN' },
];

export default function LanguageSwitcher({ variant = 'dark' }) {
  const { language, setLanguage, t } = useLanguage();
  const className = variant === 'light' ? 'language-switch language-switch--light' : 'language-switch';

  return (
    <div className={className} aria-label={t('language')}>
      {LANGUAGES.map((item) => (
        <button
          key={item.code}
          className={language === item.code ? 'language-switch__button language-switch__button--active' : 'language-switch__button'}
          type="button"
          onClick={() => setLanguage(item.code)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
