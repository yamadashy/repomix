import { useCallback, useEffect, useState } from 'react';
import { decodeView, encodeView, type ViewState } from '@/lib/viewState';

export type UpdateView = (patch: Partial<ViewState>) => void;

/**
 * Keeps the view in the URL hash. The hash is used instead of the query
 * because it also works for the preview file opened from disk.
 */
export const useViewState = (): [ViewState, UpdateView] => {
  const [view, setView] = useState(() => decodeView(window.location.hash));

  useEffect(() => {
    const encoded = encodeView(view);
    if (encoded !== window.location.hash.slice(1)) {
      window.history.replaceState(
        null,
        '',
        encoded ? `#${encoded}` : `${window.location.pathname}${window.location.search}`,
      );
    }
  }, [view]);

  useEffect(() => {
    const onHashChange = () => setView(decodeView(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const update = useCallback<UpdateView>((patch) => setView((current) => ({ ...current, ...patch })), []);
  return [view, update];
};
