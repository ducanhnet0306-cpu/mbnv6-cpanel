import { SeoTitleDescripton } from 'components/seo/title-description';
import { useEffect, useState } from 'react';

export default function EditSeoTitleDescription() {
  // Screen render too fast so unmount dispatch still not yet successfuly
  const [isFirstLoad, setIsFirstLoad] = useState(false);

  useEffect(() => {
    setIsFirstLoad(true);
  }, []);

  if (!isFirstLoad) return '';
  // Done

  return <SeoTitleDescripton mode="edit" />;
}
