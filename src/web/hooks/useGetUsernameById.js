import { useCallback } from 'react';
import { useSelector } from 'react-redux';

export default function useGetUsernameById() {
  const { compactCpanels } = useSelector(x => x.user);
  return useCallback(
    id => {
      return compactCpanels.find(x => x.id == id)?.user_name || id;
    },
    [compactCpanels]
  );
}
