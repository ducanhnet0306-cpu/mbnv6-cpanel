import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { categoryAction } from 'redux/actions';

export const useGetCategoryName = () => {
  const dispatch = useDispatch();

  const {
    getCategoryConfig: { getCategoryConfig: categoriesConfigs }
  } = useSelector(state => state.category);

  useEffect(() => {
    if (!categoriesConfigs) {
      dispatch(categoryAction.getCategoryConfig.request());
    }
  }, []);

  return useCallback(
    id => {
      if (categoriesConfigs) {
        return categoriesConfigs[id]?.name || id;
      }
      return id;
    },
    [categoriesConfigs]
  );
};
