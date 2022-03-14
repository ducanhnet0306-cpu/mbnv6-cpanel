import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { streetAction } from 'redux/actions';

const initialState = {
  getStreets: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    streets: []
  },
  deleteStreet: { ...DEFAULT_MSG },
  getStreet: { street: undefined, message: { ...DEFAULT_MSG } },
  /** Item chung cho Add/Modify. */
  modifyStreet: { loading: false, message: { ...DEFAULT_MSG } }
};

export default function streetReducer(state = initialState, action) {
  const p = action.p || null;
  const resp = action.response || {};

  switch (action.type) {
    // Clear messages.
    case streetAction.CLEAR_ALL_GET_STREETS_MESSAGE: {
      return {
        ...state,
        getStreets: {
          loading: false,
          pageCount: 0,
          streets: [],
          message: { ...DEFAULT_MSG }
        }
      };
    }
    case streetAction.CLEAR_GET_STREET_MESSAGE:
      return {
        ...state,
        getStreet: { ...state.getStreet, message: { ...DEFAULT_MSG } }
      };
    case streetAction.CLEAR_DELETE_STREET_MESSAGE: {
      return { ...state, deleteStreet: { ...DEFAULT_MSG } };
    }
    case streetAction.CLEAR_MODIFY_STREET_MESSAGE: {
      return {
        ...state,
        modifyStreet: { ...state.modifyStreet, message: { ...DEFAULT_MSG } }
      };
    }

    // Clear street.
    case streetAction.CLEAR_STREET:
      return { ...state, getStreet: { ...state.getStreet, street: undefined } };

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
          streets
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
        getStreet: {
          street: undefined,
          message: { ...DEFAULT_MSG }
        }
      };
    case streetAction.getStreet.SUCCESS:
      return {
        ...state,
        getStreet: {
          ...state.getStreet,
          street: resp
        }
      };
    case streetAction.getStreet.FAILURE:
      return {
        ...state,
        getStreet: {
          ...state.getStreet,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Modify street (Add/Update).
    case streetAction.addStreet.REQUEST:
    case streetAction.updateStreet.REQUEST:
      return {
        ...state,
        modifyStreet: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case streetAction.addStreet.SUCCESS:
    case streetAction.updateStreet.SUCCESS:
      return {
        ...state,
        modifyStreet: {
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

    default:
      return state;
  }
}
