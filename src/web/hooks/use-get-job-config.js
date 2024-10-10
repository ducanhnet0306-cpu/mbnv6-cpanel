import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { commonAction } from 'redux/actions';
import { commonServices } from 'services';

export const useGetJobConfig = () => {
  const { jobConfig } = useSelector(state => state.common);

  const dispatch = useDispatch();

  useEffect(() => {
    if (!jobConfig || Object.keys(jobConfig).length === 0) {
      getJobConfig();
    }
  }, []);

  const getJobConfig = async () => {
    const res = await commonServices.getJobConfig();
    if (res.success) {
      dispatch({
        type: commonAction.getJobConfig.SUCCESS,
        response: res.response
      });
    }
  };
};
