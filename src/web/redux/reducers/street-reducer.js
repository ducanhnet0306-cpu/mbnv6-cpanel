import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { streetAction } from 'redux/actions';

const initialState = {
  getStreets: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    streets: []
  },
  getStreetsUnapprove: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    streetsUnapprove: []
  },
  streetsByDistrictId: [],
  deleteStreet: { ...DEFAULT_MSG },
  getStreet: { street: undefined, message: { ...DEFAULT_MSG } },
  streetApprove: { loading: false, message: { ...DEFAULT_MSG } },
  deleteStreetUnapprove: { loading: false, message: { ...DEFAULT_MSG } },
  /** Item chung cho Add/Modify. */
  modifyStreet: { id: undefined, loading: false, message: { ...DEFAULT_MSG } }
};

export default function streetReducer(state = initialState, action) {
  const p = action.p || null;
  const resp = action.response || {};

  switch (action.type) {
    // Clear banner (1 item/list).
    case streetAction.CLEAR_ALL_GET_STREETS: {
      return {
        ...state,
        getStreets: {
          loading: false,
          pageCount: 0,
          streets: [],
          message: { ...DEFAULT_MSG }
        },
        deleteStreet: { ...DEFAULT_MSG }
      };
    }
    case streetAction.CLEAR_ALL_MODIFY_STREET: {
      return {
        ...state,
        getStreet: { street: undefined, message: { ...DEFAULT_MSG } },
        modifyStreet: {
          id: undefined,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    // Get streets.
    case streetAction.getStreets.REQUEST:
      return {
        ...state,
        getStreets: {
          loading: true,
          total: 0,
          streets: [],
          message: { ...DEFAULT_MSG }
        }
      };
    case streetAction.getStreets.SUCCESS:
      // Add 'index' property.
      const { total, items } = resp;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const streets = items.map((street, index) => ({
        ...street,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getStreets: {
          ...state.getStreets,
          loading: false,
          pageCount: pageInfo.pageCount,
          streets,
          total
        }
      };
    case streetAction.getStreets.FAILURE:
      return {
        ...state,
        getStreets: {
          ...state.getStreets,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    // Delete street.
    case streetAction.deleteStreet.REQUEST:
      return { ...state, deleteStreet: { ...DEFAULT_MSG } };
    case streetAction.deleteStreet.SUCCESS:
      return {
        ...state,
        deleteStreet: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };
    case streetAction.deleteStreet.FAILURE:
      return {
        ...state,
        deleteStreet: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    // Get street.
    case streetAction.getStreet.REQUEST:
      return {
        ...state,
        getStreet: { street: undefined, message: { ...DEFAULT_MSG } }
      };
    case streetAction.getStreet.SUCCESS:
      return {
        ...state,
        getStreet: { ...state.getStreet, street: resp }
      };
    case streetAction.getStreet.FAILURE:
      return {
        ...state,
        getStreet: {
          ...state.getStreet,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Get streets unapprove.
    case streetAction.getStreetsUnapprove.REQUEST:
      return {
        ...state,
        getStreetsUnapprove: {
          loading: true,
          total: 0,
          streetsUnapprove: [],
          message: { ...DEFAULT_MSG }
        }
      };
    case streetAction.getStreetsUnapprove.SUCCESS: {
      const { total, items } = resp;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const streetsUnapprove = items.map((streetUnapprove, index) => ({
        ...streetUnapprove,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getStreetsUnapprove: {
          ...state.getStreetsUnapprove,
          streetsUnapprove,
          loading: false,
          total,
          pageCount: pageInfo.pageCount
        }
      };
    }
    case streetAction.getStreetsUnapprove.FAILURE:
      return {
        ...state,
        getStreetsUnapprove: {
          ...state.getStreetsUnapprove,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    //Street approve
    case streetAction.streetApprove.REQUEST:
      return {
        ...state,
        streetApprove: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case streetAction.streetApprove.SUCCESS:
      return {
        ...state,
        streetApprove: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case streetAction.streetApprove.FAILURE:
      return {
        ...state,
        streetApprove: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    //replace street unapprove
    case streetAction.deleteStreetUnapprove.REQUEST:
      return {
        ...state,
        deleteStreetUnapprove: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case streetAction.deleteStreetUnapprove.SUCCESS:
      return {
        ...state,
        deleteStreetUnapprove: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case streetAction.deleteStreetUnapprove.FAILURE:
      return {
        ...state,
        deleteStreetUnapprove: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Modify street (Add/Update).
    case streetAction.addStreet.REQUEST:
    case streetAction.updateStreet.REQUEST:
      return {
        ...state,
        modifyStreet: {
          ...state.modifyStreet,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case streetAction.addStreet.SUCCESS:
      return {
        ...state,
        modifyStreet: {
          id: resp.id,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case streetAction.updateStreet.SUCCESS:
      return {
        ...state,
        modifyStreet: {
          ...state.modifyStreet,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case streetAction.addStreet.FAILURE:
    case streetAction.updateStreet.FAILURE:
      return {
        ...state,
        modifyStreet: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    case streetAction.getStreetsByDistrictId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case streetAction.getStreetsByDistrictId.SUCCESS: {
      return {
        ...state,
        streetsByDistrictId: resp,
        loading: false,
        onDelete: false
      };
    }

    case streetAction.getStreetsByDistrictId.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    default:
      return state;
  }
}
