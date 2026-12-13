'use client';

import { useState } from 'react';

export default function ProductThumbnail({ thumbnail, original, name }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const [originalFailed, setOriginalFailed] = useState(null);
  const src = failedUrl === thumbnail ? original : thumbnail;

  if (!src || originalFailed === src) {
    return <span className="pcard-empty">Foto tidak tersedia</span>;
  }

  return (
    <img src={src} alt={name} loading="lazy" onError={() => {
      if (src !== original && original) setFailedUrl(thumbnail);
      else setOriginalFailed(src);
    }} />
  );
}
