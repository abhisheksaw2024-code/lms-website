import { useEffect } from 'react';

const SITE_NAME = 'Growfinty';

/**
 * Sets the document title for the current page.
 * @param {string} title - Page-specific title (without site name)
 * @param {string} [description] - Optional meta description
 */
export const usePageTitle = (title, description) => {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME;

    // Update or create meta description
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
        document.title = prevTitle;
        if (metaDesc) metaDesc.content = prevDesc || '';
      };
    }

    return () => { document.title = prevTitle; };
  }, [title, description]);
};
