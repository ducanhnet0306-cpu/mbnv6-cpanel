import { jobseekerAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';
export const datas = [
  {
    user_id: 1,
    full_name: 'string',
    avatar: 'https://i.postimg.cc/NLnvH4hx/SonTung.png',
    updated: '2024-03-01T02:57:29.386Z',
    review_by_name: 'string',
    review_at: '2024-03-01T02:57:29.386Z',
    updated_display: 'string',
    review_display: 'string',
    phone: 'string'
  },
  {
    user_id: 0,
    full_name: 'string',
    avatar: 'https://i.postimg.cc/NLnvH4hx/SonTung.png',
    updated: '2024-03-01T02:57:29.386Z',
    review_by_name: 'string',
    review_at: '2024-03-01T02:57:29.386Z',
    updated_display: 'string',
    review_display: 'string',
    phone: 'string'
  },
  {
    user_id: 0,
    full_name: 'string',
    avatar: 'https://i.postimg.cc/NLnvH4hx/SonTung.png',
    updated: '2024-03-01T02:57:29.386Z',
    review_by_name: 'string',
    review_at: '2024-03-01T02:57:29.386Z',
    updated_display: 'string',
    review_display: 'string',
    phone: 'string'
  },
  {
    user_id: 0,
    full_name: 'string',
    avatar: 'https://i.postimg.cc/NLnvH4hx/SonTung.png',
    updated: '2024-03-01T02:57:29.386Z',
    review_by_name: 'string',
    review_at: '2024-03-01T02:57:29.386Z',
    updated_display: 'string',
    review_display: 'string',
    phone: 'string'
  },
  {
    user_id: 0,
    full_name: 'string',
    avatar: 'https://i.postimg.cc/NLnvH4hx/SonTung.png',
    updated: '2024-03-01T02:57:29.386Z',
    review_by_name: 'string',
    review_at: '2024-03-01T02:57:29.386Z',
    updated_display: 'string',
    review_display: 'string',
    phone: 'string'
  },
  {
    user_id: 0,
    full_name: 'string',
    avatar: 'https://i.postimg.cc/NLnvH4hx/SonTung.png',
    updated: '2024-03-01T02:57:29.386Z',
    review_by_name: 'string',
    review_at: '2024-03-01T02:57:29.386Z',
    updated_display: 'string',
    review_display: 'string',
    phone: 'string'
  }
];

export const totaldata = 20;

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
          list: datas,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: 'Fail listing'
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
        total: totaldata
      };
    default:
      return state;
  }
}
export default jobseekerReducer;
