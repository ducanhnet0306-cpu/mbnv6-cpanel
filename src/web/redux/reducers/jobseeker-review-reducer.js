import { jobseekerReviewAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';
const detailData = {
  user_id: 0,
  full_name: 'string',
  avatar: 'https://i.postimg.cc/NLnvH4hx/SonTung.png',
  updated: '2024-03-01T02:57:29.386Z',
  review_by_name: 'string',
  review_at: '2024-03-01T02:57:29.386Z',
  updated_display: 'string',
  review_display: 'string',
  phone: 'string'
};

export const initialState = {
  jobseeker: {}
};

function jobseekerReviewReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;
  switch (type) {
    /* GetDetail */
    case jobseekerReviewAction.getJobseeker.REQUEST:
      return {
        ...state,
        jobseeker: {}
      };
    case jobseekerReviewAction.getJobseeker.SUCCESS: {
      return {
        ...state,
        jobseeker: response
      };
    }
    case jobseekerReviewAction.getJobseeker.FAILURE: {
      return {
        ...state,
        jobseeker: {}
      };
    }
    default:
      return state;
  }
}
export default jobseekerReviewReducer;
