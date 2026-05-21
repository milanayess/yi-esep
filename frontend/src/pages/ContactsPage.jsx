import { useLanguage } from '../context/LanguageContext';

const WHATSAPP_NUMBER = '+996 555 000 000';
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}`;

export default function ContactsPage() {
  const { t } = useLanguage();

  return (
    <div className="stack">
      <section className="panel">
        <div className="panel__header">
          <h2>{t('contactsUk')}</h2>
        </div>

        <dl className="details-list">
          <div className="details-list__row">
            <dt>{t('emergencyService')}</dt>
            <dd>+996 (312) 11-11-11</dd>
          </div>
          <div className="details-list__row">
            <dt>{t('callCenter')}</dt>
            <dd>105</dd>
          </div>
          <div className="details-list__row">
            <dt>{t('supportEmail')}</dt>
            <dd>uk@domain.kg</dd>
          </div>
          <div className="details-list__row">
            <dt>{t('whatsappNumber')}</dt>
            <dd>{WHATSAPP_NUMBER}</dd>
          </div>
        </dl>
      </section>

      <section className="panel contact-panel">
        <div>
          <h3>{t('chatWithUk')}</h3>
        </div>
        <a className="button button--primary" href={WHATSAPP_LINK} target="_blank" rel="noreferrer">
          {t('contactWhatsapp')}
        </a>
      </section>
    </div>
  );
}
