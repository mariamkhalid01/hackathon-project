import {useTranslation} from 'react-i18next';
import {useLocation} from 'react-router';
import {usePwa} from '@/store/pwa';

/** Offers a new version. Stays away while a question may be open, since updating reloads the page. */
export function UpdateBar() {
  const {t} = useTranslation();
  const {pathname} = useLocation();
  const update = usePwa((state) => state.update);
  const busy = pathname.startsWith('/practice/') || pathname.startsWith('/explore/');
  return (
    <div role="status">
      {update && !busy && (
        <div className="bg-ink text-white">
          <div className="page flex min-h-14 flex-wrap items-center gap-x-6 py-1">
            <p className="font-semibold">{t('update.ready')}</p>
            <button type="button" className="min-h-11 font-bold text-sun underline underline-offset-4" onClick={update}>{t('update.button')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
