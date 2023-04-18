import { DEFAULT_MSG, MSG_TYPES, SiteIds } from 'utils';
import { mappingAction } from 'redux/actions';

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

function mappingReducer(state = initialState, action) {
  let { type, error, response } = action;

  switch (type) {
    // Get sites.
    case mappingAction.getSites.REQUEST:
      return { ...state, sites: [] };

    case mappingAction.getSites.SUCCESS: {
      const sites = response.filter(s => s.id !== SiteIds.Muaban);
      return { ...state, sites };
    }

    // Get systables.
    case mappingAction.getSysTables.REQUEST:
      return { ...state, sysTables: [] };

    case mappingAction.getSysTables.SUCCESS:
      return { ...state, sysTables: response };

    // Get SysCode mappings.
    case mappingAction.getSysCodeMappings.REQUEST:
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

    case mappingAction.getSysCodeMappings.SUCCESS: {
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

    case mappingAction.getSysCodeMappings.FAILURE:
      return {
        ...state,
        getSysCodeMappings: {
          ...state.getSysCodeMappings,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Get SysCodes to mapping.
    case mappingAction.getSysCodesToMapping.REQUEST:
      return { ...state, sysCodeToMappings: [] };

    case mappingAction.getSysCodesToMapping.SUCCESS:
      return { ...state, sysCodeToMappings: response };

    // Process mapping sysCode.
    case mappingAction.mappingSysCode.REQUEST:
      return {
        ...state,
        mappingSysCode: { loading: true, message: { ...DEFAULT_MSG } }
      };

    case mappingAction.mappingSysCode.SUCCESS:
      return {
        ...state,
        mappingSysCode: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };

    case mappingAction.mappingSysCode.FAILURE:
      return {
        ...state,
        mappingSysCode: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    case mappingAction.RESET_STATE:
      return { ...initialState };

    default:
      return state;
  }
}

export default mappingReducer;
