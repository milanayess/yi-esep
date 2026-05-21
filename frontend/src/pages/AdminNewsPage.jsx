import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDateTime, toInputDate } from '../utils/format';

const initialForm = {
  title: '',
  excerpt: '',
  body: '',
  published_at: `${toInputDate(new Date())}T09:00`,
  is_pinned: false,
};

export default function AdminNewsPage() {
  const { token } = useAuth();
  const { t } = useLanguage();
  const [news, setNews] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadNews() {
    try {
      const response = await apiFetch('/admin/news', { token });
      setNews(response.news);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadNews();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      await apiFetch('/admin/news', {
        method: 'POST',
        token,
        body: {
          ...form,
          is_pinned: Boolean(form.is_pinned),
          published_at: form.published_at,
        },
      });

      setForm(initialForm);
      setMessage(t('newsPublished'));
      await loadNews();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="stack">
      <section className="panel">
        <div className="panel__header">
          <h2>{t('addNews')}</h2>
        </div>

        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>{t('title')}</span>
            <input value={form.title} onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))} required />
          </label>

          <label className="field">
            <span>{t('excerpt')}</span>
            <input value={form.excerpt} onChange={(event) => setForm((prev) => ({ ...prev, excerpt: event.target.value }))} />
          </label>

          <label className="field">
            <span>{t('newsText')}</span>
            <textarea value={form.body} onChange={(event) => setForm((prev) => ({ ...prev, body: event.target.value }))} rows="6" required />
          </label>

          <div className="grid grid--2">
            <label className="field">
              <span>{t('publishedAt')}</span>
              <input type="datetime-local" value={form.published_at} onChange={(event) => setForm((prev) => ({ ...prev, published_at: event.target.value }))} />
            </label>

            <label className="field checkbox-field">
              <input type="checkbox" checked={form.is_pinned} onChange={(event) => setForm((prev) => ({ ...prev, is_pinned: event.target.checked }))} />
              <span>{t('pinNews')}</span>
            </label>
          </div>

          {message ? <div className="info-banner">{message}</div> : null}

          <button className="button button--primary" type="submit" disabled={submitting}>
            {submitting ? t('publishing') : t('publish')}
          </button>
        </form>
      </section>

      <section className="stack">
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
      </section>
    </div>
  );
}
