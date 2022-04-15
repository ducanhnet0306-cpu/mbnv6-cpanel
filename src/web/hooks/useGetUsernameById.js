import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { userAction } from 'redux/actions';

export default function useGetUsernameById() {
  const dispatch = useDispatch();

  const { compactCpanelIds, compactCpanels } = useSelector(x => x.user);

  useEffect(() => {
    if (compactCpanels.length === 0) {
      dispatch(userAction.compactCpanels.request());
    }
  }, []);

  return useCallback(
    id => compactCpanelIds[id]?.user_name || id,
    [compactCpanelIds]
  );
}
