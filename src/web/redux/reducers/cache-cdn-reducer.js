import { cacheCDNAction } from 'redux/actions';
import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

export const initialState = {
  deleteCacheCDN: { ...apiState }
};

export default function cacheCDNReducer(state = initialState, action) {
  const resp = action.response || {};
  const { error, response, p } = action;

  switch (action.type) {
    // Delete
    case cacheCDNAction.deleteCacheCDN.REQUEST:
      return {
        ...state,
        deleteCacheCDN: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case cacheCDNAction.deleteCacheCDN.SUCCESS:
      return {
        ...state,
        deleteCacheCDN: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case cacheCDNAction.deleteCacheCDN.FAILURE:
      return {
        ...state,
        deleteCacheCDN: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // CLEAN.
    case cacheCDNAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };
    }
    default:
      return state;
  }
}
