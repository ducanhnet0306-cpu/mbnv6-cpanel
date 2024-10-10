import { commonAction } from 'redux/actions';

const initialState = {
  jobConfig: {}
};

function commonReducer(state = initialState, action) {
  let resp = action.response || {};
  let p = action.p || {};

  let { type, response, error } = action;

  switch (action.type) {
    case commonAction.getJobConfig.REQUEST:
      return {
        ...state,
        jobConfig: {}
      };

    case commonAction.getJobConfig.SUCCESS:
      return {
        ...state,
        jobConfig: response
      };

    default:
      return state;
  }
}

export default commonReducer;
