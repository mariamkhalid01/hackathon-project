import {useTranslation} from 'react-i18next';
import {today} from '@/lib/day';
import {stampStatus} from '@/services/rewards/stamps';
import {useProgress} from '@/store/progress';
import {Stamp} from './Stamp';

export function StampAlbum() {
  const {t} = useTranslation();
  const progress = useProgress();
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 xl:grid-cols-4">
      {stampStatus(progress, today()).map(({id, earned, value, target}) => (
        <li key={id} className="grid content-start gap-3">
          <Stamp id={id} earned={earned} className="w-28 md:w-32" />
          <div>
            <h3 className="text-lg leading-tight">{t(`stamps.${id}.name`)}</h3>
            <p className="mt-1 text-[0.95rem] leading-snug">{t(`stamps.${id}.how`)}</p>
            <p className="mt-1 text-[0.95rem] font-bold tabular-nums">
              {earned ? t('rewards.earned') : target > 1 ? t('rewards.count', {value, target}) : t('rewards.notYet')}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
