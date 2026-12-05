import { useEffect } from 'react';

const SITE_NAME = 'Growfinty';

/**
 * Keeps the browser tab title branded as Growfinty and updates meta description for SEO.
 * @param {string} _title - Unused page-specific title (browser tab stays "Growfinty")
 * @param {string} [description] - Optional meta description
 */
export const usePageTitle = (_title, description) => {
  useEffect(() => {
    document.title = SITE_NAME;

    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      const prevDesc = metaDesc?.content;
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = description;
      return () => {
        document.title = SITE_NAME;
        if (metaDesc) metaDesc.content = prevDesc || '';
      };
    }

    return () => { document.title = SITE_NAME; };
  }, [description]);
};
