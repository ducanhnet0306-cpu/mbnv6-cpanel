import { jobseekerReviewAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  jobseeker: {},
  configErrors: {},
  review: { loading: false, message: { ...DEFAULT_MSG } },
  nextReview: { message: { ...DEFAULT_MSG }, idNext: 0 }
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

    /* Next Review */
    case jobseekerReviewAction.getReviewNextJobseeker.REQUEST:
      return {
        ...state,
        nextReview: { message: { ...DEFAULT_MSG }, idNext: 0 }
      };
    case jobseekerReviewAction.getReviewNextJobseeker.SUCCESS: {
      return {
        ...state,
        jobseeker: response,
        nextReview: { message: { ...DEFAULT_MSG }, idNext: response?.user_id }
      };
    }
    case jobseekerReviewAction.getReviewNextJobseeker.FAILURE: {
      return {
        ...state,
        jobseeker: { ...state.jobseeker },
        nextReview: {
          message: { type: MSG_TYPES.ERROR, content: error?.message },
          idNext: 0
        }
      };
    }
    /*Clear Message Next Review */
    case jobseekerReviewAction.CLEAN_MESSAGE_REVIEW_NEXT: {
      return {
        ...state,
        nextReview: {
          ...state.nextReview,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    default:
      return state;
  }
}
export default jobseekerReviewReducer;
