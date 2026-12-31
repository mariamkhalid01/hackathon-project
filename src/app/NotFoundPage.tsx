import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {usePageTitle} from '@/hooks/usePageTitle';

export function NotFoundPage() {
  const {t} = useTranslation();
  usePageTitle(t('notFound.title'));
  return (
    <div className="page grid justify-items-start gap-5 py-16">
      <h1 className="headline">{t('notFound.title')}</h1>
      <p>{t('notFound.body')}</p>
      <Link to="/" className="btn btn-ink">{t('notFound.home')}</Link>
    </div>
  );
}
