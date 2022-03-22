import { useEffect, useState } from 'react';
import { Template } from './template';

export default function EditSeoTemplate() {
  // Screen render too fast so unmount dispatch still not yet successfuly
  const [isFirstLoad, setIsFirstLoad] = useState(false);

  useEffect(() => {
    setIsFirstLoad(true);
  }, []);

  if (!isFirstLoad) return '';
  // Done

  return <Template mode="edit" />;
}
