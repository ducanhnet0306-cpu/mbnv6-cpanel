import { DEFAULT_MSG, MSG_TYPES, SiteIds } from 'utils';
import { syscodeAction } from 'redux/actions';

export const initialState = {
  sites: [],
  sysTables: [],
  /** Danh sách syscode mapping (có thể đã hoặc chưa map). */
  getSysCodeMappings: {
    total: 0,
    sysCodeMappings: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  /** Danh sách syscode để tiến hành mapping. */
  sysCodeToMappings: [],
  mappingSysCode: { loading: false, message: { ...DEFAULT_MSG } }
};

function syscodeReducer(state = initialState, action) {
  let { type, error, response } = action;

  switch (type) {
    // Get sites.
    case syscodeAction.getSites.REQUEST:
      return { ...state, sites: [] };

    case syscodeAction.getSites.SUCCESS: {
      const sites = response.filter(s => s.id !== SiteIds.Muaban);
      return { ...state, sites };
    }

    // Get systables.
    case syscodeAction.getSysTables.REQUEST:
      return { ...state, sysTables: [] };

    case syscodeAction.getSysTables.SUCCESS:
      return { ...state, sysTables: response };

    // Get SysCode mappings.
    case syscodeAction.getSysCodeMappings.REQUEST:
      return {
        ...state,
        getSysCodeMappings: {
          ...state.getSysCodeMappings,
          total: 0,
          sysCodeMappings: [],
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };

    case syscodeAction.getSysCodeMappings.SUCCESS: {
      const { total, items } = response;
      return {
        ...state,
        getSysCodeMappings: {
          ...state.getSysCodeMappings,
          loading: false,
          total,
          sysCodeMappings: items
        }
      };
    }

    case syscodeAction.getSysCodeMappings.FAILURE:
      return {
        ...state,
        getSysCodeMappings: {
          ...state.getSysCodeMappings,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Get SysCodes to mapping.
    case syscodeAction.getSysCodesToMapping.REQUEST:
      return { ...state, sysCodeToMappings: [] };

    case syscodeAction.getSysCodesToMapping.SUCCESS:
      return { ...state, sysCodeToMappings: response };

    // Process mapping sysCode.
    case syscodeAction.mappingSysCode.REQUEST:
      return {
        ...state,
        mappingSysCode: { loading: true, message: { ...DEFAULT_MSG } }
      };

    case syscodeAction.mappingSysCode.SUCCESS:
      return {
        ...state,
        mappingSysCode: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };

    case syscodeAction.mappingSysCode.FAILURE:
      return {
        ...state,
        mappingSysCode: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    case syscodeAction.RESET_STATE:
      return { ...initialState };

    default:
      return state;
  }
}

export default syscodeReducer;
