import { userBusinessAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  userBusinessListing: [],
  loading: false,
  total: 0,
  updateApproved: {
    loading: false,
    message: { ...DEFAULT_MSG },
    id: 0
  },
  message: { ...DEFAULT_MSG },
  deleteBusiness: {
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  userBusinessDetail: {
    loading: false,
    detail: {}
  },
  reApproved: {
    message: { ...DEFAULT_MSG },
    id: 0
  }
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
        total: 0,
        message: { ...DEFAULT_MSG }
      };
    }

    case userBusinessAction.updateStatusApproved.REQUEST: {
      return {
        ...state,
        updateApproved: {
          loading: true,
          message: { ...DEFAULT_MSG },
          id: 0
        }
      };
    }
    case userBusinessAction.updateStatusApproved.SUCCESS: {
      const { id, success_response } = response;
      return {
        ...state,
        updateApproved: {
          loading: false,
          id: id,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: success_response?.message
          }
        }
      };
    }
    case userBusinessAction.updateStatusApproved.FAILURE: {
      return {
        ...state,
        updateApproved: {
          loading: false,
          id: 0,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };
    }

    case userBusinessAction.CLEAN_MESSAGE: {
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };
    }
    case userBusinessAction.deleteUserBusiness.REQUEST: {
      return {
        ...state,
        deleteBusiness: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case userBusinessAction.deleteUserBusiness.SUCCESS: {
      return {
        ...state,
        deleteBusiness: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    }
    case userBusinessAction.deleteUserBusiness.FAILURE: {
      return {
        ...state,
        deleteBusiness: {
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };
    }
    case userBusinessAction.CLEAN_MESSAGE_DELETE: {
      return {
        ...state,
        deleteBusiness: {
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case userBusinessAction.CLEAN_MESSAGE_UPDATE: {
      return {
        ...state,
        updateApproved: {
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case userBusinessAction.getDetailUserBusiness.REQUEST: {
      return {
        ...state,
        userBusinessDetail: {
          loading: true,
          detail: {}
        }
      };
    }
    case userBusinessAction.getDetailUserBusiness.SUCCESS: {
      return {
        ...state,
        userBusinessDetail: {
          loading: false,
          detail: response
        }
      };
    }
    case userBusinessAction.getDetailUserBusiness.FAILURE: {
      return {
        ...state,
        userBusinessDetail: {
          loading: false,
          detail: {}
        }
      };
    }
    // reApprove
    case userBusinessAction.reApprove.REQUEST: {
      return {
        ...state,
        reApproved: {
          message: { ...DEFAULT_MSG },
          id: 0
        }
      };
    }
    case userBusinessAction.reApprove.SUCCESS: {
      const { id, successResponse } = response;
      return {
        ...state,
        reApproved: {
          id: id,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: successResponse?.message
          }
        }
      };
    }
    case userBusinessAction.reApprove.FAILURE: {
      return {
        ...state,
        reApproved: {
          id: 0,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };
    }
    case userBusinessAction.CLEAN_MESSAGE_REAPPROVE: {
      return {
        ...state,
        reApproved: {
          ...state.reApproved,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    default:
      return state;
  }
}

export default userBusinessReducer;
