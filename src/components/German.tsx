import type {ReactNode} from 'react';

/** Marks German text for screen readers and keeps its direction inside Arabic. */
export function German({children, className}: {children?: ReactNode; className?: string}) {
  return (
    <bdi lang="de" dir="ltr" className={className}>
      {children}
    </bdi>
  );
}

/** For <Trans components={germanTags}>: translations wrap German in <de>. */
export const germanTags = {de: <German className="font-bold whitespace-nowrap" />};
