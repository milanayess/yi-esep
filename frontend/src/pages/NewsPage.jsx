import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDateTime } from '../utils/format';

export default function NewsPage() {
  const { token } = useAuth();
  const { t } = useLanguage();
  const [news, setNews] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiFetch('/news', { token })
      .then((response) => setNews(response.news))
      .catch((error) => setMessage(error.message));
  }, []);

  return (
    <div className="stack">
      {message ? <div className="info-banner">{message}</div> : null}

      {news.length ? (
        news.map((item) => (
          <article className="panel" key={item.id}>
            <div className="panel__header">
              <div>
                <h2>{item.title}</h2>
                <p className="muted">
                  {formatDateTime(item.published_at)}
                  {item.author ? ` • ${item.author}` : ''}
                  {item.is_pinned ? ` • ${t('pinned')}` : ''}
                </p>
              </div>
            </div>
            {item.excerpt ? <p className="news-lead">{item.excerpt}</p> : null}
            <p>{item.body}</p>
          </article>
        ))
      ) : (
        <div className="empty-block">{t('noNews')}</div>
      )}
    </div>
  );
}
