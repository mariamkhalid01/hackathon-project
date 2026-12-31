import {Camera} from 'lucide-react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {Shape} from '@/components/Shape';
import {RoomVignette} from '@/features/room/RoomVignette';
import {usePageTitle} from '@/hooks/usePageTitle';
import {ScoreLine} from './ScoreLine';

/** Two doors: the camera, or the room. Nothing asks for permission until one is opened. */
export function ExplorePage() {
  const {t} = useTranslation();
  usePageTitle(t('explore.title'));
  return (
    <div className="grid grow md:grid-cols-[1.4fr_1fr]">
      <h1 className="sr-only">{t('explore.title')}</h1>
      <section className="relative grid content-center overflow-hidden px-[clamp(1.25rem,4vw,4rem)] py-12">
        <Shape name="open" className="absolute -end-1/4 top-1/2 h-[125%] -translate-y-1/2 text-ink-lift" />
        <div className="relative grid justify-items-start gap-6">
          <h2 className="headline max-w-[10ch]">{t('explore.cameraTitle')}</h2>
          <p className="max-w-[34ch] text-xl">{t('explore.cameraBody')}</p>
          <Link to="/explore/camera" className="btn btn-sun">
            <Camera className="size-5" aria-hidden="true" />
            {t('explore.openCamera')}
          </Link>
          <p className="max-w-[44ch] text-white/85">{t('explore.cameraPrivacy')}</p>
          <ScoreLine />
        </div>
      </section>
      <section className="flex flex-col justify-between gap-10 bg-sun pt-12 text-ink">
        <div className="my-auto grid justify-items-start gap-6 px-[clamp(1.25rem,4vw,4rem)]">
        <h2 className="title">{t('explore.roomTitle')}</h2>
        <p className="max-w-[36ch] text-lg">{t('explore.roomBody')}</p>
        <Link to="/explore/room" className="btn btn-ink">{t('explore.openRoom')}</Link>
        </div>
        <RoomVignette />
      </section>
    </div>
  );
}
