import { userBusinessAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  userBusinessListing: [],
  loading: false,
  total: 0,
  updateApproved: false,
  message: { ...DEFAULT_MSG }
};

function userBusinessReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;

  switch (type) {
    case userBusinessAction.getListingUserBusiness.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }
    case userBusinessAction.getListingUserBusiness.SUCCESS: {
      const { items } = response;
      const list = items.map((i, index) => ({
        ...i,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        userBusinessListing: list
      };
    }
    case userBusinessAction.getListingUserBusiness.FAILURE: {
      return {
        ...state,
        loading: false,
        userBusinessListing: [],
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    case userBusinessAction.getTotalUserBusiness.REQUEST: {
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };
    }
    case userBusinessAction.getTotalUserBusiness.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        total: total
      };
    }
    case userBusinessAction.getTotalUserBusiness.FAILURE: {
      return {
        ...state,
        total: total,
        message: { ...DEFAULT_MSG }
      };
    }

    case userBusinessAction.updateStatusApproved.REQUEST: {
      return {
        ...state,
        loading: true,
        updateApproved: false,
        message: { ...DEFAULT_MSG }
      };
    }
    case userBusinessAction.updateStatusApproved.SUCCESS: {
      const { message } = response;
      return {
        ...state,
        loading: false,
        updateApproved: true,
        message: {
          type: MSG_TYPES.SUCCESS,
          content: message
        }
      };
    }
    case userBusinessAction.updateStatusApproved.FAILURE: {
      return {
        ...state,
        loading: false,
        updateApproved: false,
        message: { ...DEFAULT_MSG }
      };
    }

    case userBusinessAction.CLEAN_MESSAGE: {
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };
    }
    default:
      return state;
  }
}

export default userBusinessReducer;
