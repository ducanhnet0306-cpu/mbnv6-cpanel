import { Seo } from 'components/seo';
import { useEffect, useState } from 'react';

export default function EditSeo() {
  // Screen render too fast so unmount dispatch still not yet successfuly
  const [isFirstLoad, setIsFirstLoad] = useState(false);

  useEffect(() => {
    setIsFirstLoad(true);
  }, []);

  if (!isFirstLoad) return '';
  // Done

  return <Seo mode="edit" />;
}
