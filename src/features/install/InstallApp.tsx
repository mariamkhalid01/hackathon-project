import {useTranslation} from 'react-i18next';
import {install, useInstallWay} from '@/store/pwa';

/** The install button, or what to do by hand where browsers offer no button. */
export function InstallApp() {
  const {t} = useTranslation();
  const way = useInstallWay();
  if (way === 'prompt') {
    return <button type="button" className="btn btn-ink" onClick={() => void install()}>{t('install.button')}</button>;
  }
  return (
    <div className="grid max-w-[60ch] gap-3" role="status">
      <p className="font-semibold">{t(`install.${way}`)}</p>
      {way === 'ios' && <p>{t('install.iosProgress')}</p>}
    </div>
  );
}
