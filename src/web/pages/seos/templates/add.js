import { SeoTemplate } from 'components/seos-templates';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { seoTemplateAction } from 'redux/actions';

export default function AddSeoTemplate() {
  const dispatch = useDispatch();
  // Refactor later...
  useEffect(() => {
    dispatch(seoTemplateAction.fakeSeoTemplates);
  }, []);

  // Screen render too fast so unmount dispatch still not yet successfuly
  const [isFirstLoad, setIsFirstLoad] = useState(false);
  useEffect(() => {
    setIsFirstLoad(true);
  }, []);

  if (!isFirstLoad) return '';
  // Done

  return <SeoTemplate mode="add" />;
}
