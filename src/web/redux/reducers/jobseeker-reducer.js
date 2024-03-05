import { jobseekerAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  jobseekers: {
    list: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  total: 0
};

function jobseekerReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;
  switch (type) {
    /* Listing */
    case jobseekerAction.getJobseekers.REQUEST:
      return {
        ...state,
        jobseekers: { list: [], loading: true, message: { ...DEFAULT_MSG } }
      };
    case jobseekerAction.getJobseekers.SUCCESS: {
      const listing = response?.items?.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        jobseekers: {
          list: listing,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case jobseekerAction.getJobseekers.FAILURE: {
      return {
        ...state,
        jobseekers: {
          list: [],
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };
    }
    case jobseekerAction.CLEAN_MESSAGE_GET_LISTING: {
      return {
        ...state,
        jobseekers: {
          ...state.jobseekers,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    // Total
    case jobseekerAction.getJobseekersTotal.REQUEST:
      return {
        ...state,
        total: 0
      };
    case jobseekerAction.getJobseekersTotal.SUCCESS:
      return {
        ...state,
        total: response?.total
      };
    case jobseekerAction.getJobseekersTotal.FAILURE:
      return {
        ...state,
        total: 0
      };
    default:
      return state;
  }
}
export default jobseekerReducer;
