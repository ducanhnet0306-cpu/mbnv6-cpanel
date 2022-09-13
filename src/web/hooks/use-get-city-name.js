import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { cityAction } from 'redux/actions';

export const useGetCityName = () => {
  const dispatch = useDispatch();

  const {
    citiesConfig: { citiesConfigs }
  } = useSelector(state => state.city);

  useEffect(() => {
    if (citiesConfigs === null) {
      dispatch(cityAction.getCitiesConfig.request());
    }
  }, []);

  return useCallback(
    id => {
      if (citiesConfigs) {
        return citiesConfigs[id]?.name || id;
      }
      return id;
    },
    [citiesConfigs]
  );
};
