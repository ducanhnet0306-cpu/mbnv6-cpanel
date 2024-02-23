import { loyaltySettingAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  loyalties: { list: [], loading: false, message: { ...DEFAULT_MSG } },
  add: { loading: false, message: { ...DEFAULT_MSG } },
  delete: { loading: false, message: { ...DEFAULT_MSG } },
  loyalTyDetail: {},
  update: { loading: false, message: { ...DEFAULT_MSG } }
};

function loyaltySettingReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    /* Listing */
    case loyaltySettingAction.getLoyalties.REQUEST:
      return {
        ...state,
        loyalties: { list: [], loading: true, message: { ...DEFAULT_MSG } }
      };
    case loyaltySettingAction.getLoyalties.SUCCESS: {
      const listing = response?.map((item, index) => ({
        ...item,
        index: index + 1
      }));
      return {
        ...state,
        loyalties: {
          list: listing,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case loyaltySettingAction.getLoyalties.FAILURE: {
      return {
        ...state,
        loyalties: {
          list: [],
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }
    case loyaltySettingAction.CLEAN_MESSAGE_GET_LOYALTIES: {
      return {
        ...state,
        loyalties: {
          ...state.loyalties,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    /* Add */
    case loyaltySettingAction.createLoyalty.REQUEST:
      return {
        ...state,
        add: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case loyaltySettingAction.createLoyalty.SUCCESS: {
      return {
        ...state,
        add: {
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response?.message
          }
        }
      };
    }
    case loyaltySettingAction.createLoyalty.FAILURE: {
      return {
        ...state,
        add: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }
    case loyaltySettingAction.CLEAN_MESSAGE_ADD_LOYALTY: {
      return {
        ...state,
        add: {
          ...state.add,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    /* Delete */
    case loyaltySettingAction.deleteLoyalty.REQUEST:
      return {
        ...state,
        delete: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case loyaltySettingAction.deleteLoyalty.SUCCESS: {
      return {
        ...state,
        delete: {
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response?.message
          }
        }
      };
    }
    case loyaltySettingAction.deleteLoyalty.FAILURE: {
      return {
        ...state,
        delete: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }

    case loyaltySettingAction.CLEAN_MESSAGE_DELETE: {
      return {
        ...state,
        delete: {
          ...state.deleteLoyalty,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    /* GetDetail */
    case loyaltySettingAction.getDetailLoyalty.REQUEST:
      return {
        ...state,
        loyalTyDetail: {}
      };
    case loyaltySettingAction.getDetailLoyalty.SUCCESS: {
      return {
        ...state,
        loyalTyDetail: response
      };
    }
    case loyaltySettingAction.getDetailLoyalty.FAILURE: {
      return {
        ...state,
        loyalTyDetail: {}
      };
    }

    /* Update  */
    case loyaltySettingAction.updateLoyalty.REQUEST:
      return {
        ...state,
        update: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case loyaltySettingAction.updateLoyalty.SUCCESS: {
      return {
        ...state,
        update: {
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response?.message
          }
        }
      };
    }
    case loyaltySettingAction.updateLoyalty.FAILURE: {
      return {
        ...state,
        update: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }

    case loyaltySettingAction.CLEAN_MESSAGE_UPDATE: {
      return {
        ...state,
        update: {
          ...state.update,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    default:
      return state;
  }
}
export default loyaltySettingReducer;
