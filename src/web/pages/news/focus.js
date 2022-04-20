import { NewsListing } from 'components/news/listing';
import { useEffect, useState } from 'react';

export default function News() {
  // Screen render too fast so unmount dispatch still not yet successfuly
  const [isFirstLoad, setIsFirstLoad] = useState(false);

  useEffect(() => {
    setIsFirstLoad(true);
  }, []);

  if (!isFirstLoad) return '';
  // Done

  return <NewsListing mode="news-focuses" />;
}
