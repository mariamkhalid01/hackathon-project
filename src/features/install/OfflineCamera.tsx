import {useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {isModelSaved, saveModel} from '@/services/pwa/cameraModel';

type Status = 'checking' | 'missing' | 'loading' | 'saved' | 'failed';

/** Saves the recognition model in advance, so that the camera works without internet. */
export function OfflineCamera() {
  const {t} = useTranslation();
  const [status, setStatus] = useState<Status>('checking');

  useEffect(() => {
    let active = true;
    isModelSaved().catch(() => false).then((saved) => active && setStatus(saved ? 'saved' : 'missing'));
    return () => { active = false; };
  }, []);

  const download = () => {
    setStatus('loading');
    saveModel().then(() => setStatus('saved'), () => setStatus('failed'));
  };

  return (
    <div className="grid justify-items-start gap-4">
      {(status === 'missing' || status === 'failed' || status === 'loading') && (
        <button type="button" className="btn btn-line" aria-disabled={status === 'loading'}
          onClick={() => status !== 'loading' && download()}>
          {t(status === 'loading' ? 'offline.loading' : 'offline.download')}
        </button>
      )}
      <p role="status" className="max-w-[60ch] font-semibold">
        {status === 'saved' && t('offline.saved')}
        {status === 'failed' && t('offline.failed')}
      </p>
    </div>
  );
}
