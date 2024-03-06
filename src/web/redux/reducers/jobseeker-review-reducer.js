import { jobseekerReviewAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  jobseeker: {},
  configErrors: {},
  review: { loading: false, message: { ...DEFAULT_MSG } }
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
    /* Get Config of errors */
    case jobseekerReviewAction.getListOfConfig.REQUEST:
      return {
        ...state,
        configErrors: {}
      };
    case jobseekerReviewAction.getListOfConfig.SUCCESS: {
      return {
        ...state,
        configErrors: response
      };
    }
    case jobseekerReviewAction.getListOfConfig.FAILURE: {
      return {
        ...state,
        configErrors: {}
      };
    }

    /* Review jobseeker  */
    case jobseekerReviewAction.reviewJobseeker.REQUEST:
      return {
        ...state,
        review: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case jobseekerReviewAction.reviewJobseeker.SUCCESS: {
      return {
        ...state,
        review: {
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response?.message
          }
        }
      };
    }
    case jobseekerReviewAction.reviewJobseeker.FAILURE: {
      return {
        ...state,
        review: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }

    case jobseekerReviewAction.CLEAN_MESSAGE_REVIEW: {
      return {
        ...state,
        review: {
          ...state.review,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    default:
      return state;
  }
}
export default jobseekerReviewReducer;
