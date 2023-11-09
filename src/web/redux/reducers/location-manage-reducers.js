import { MSG_TYPES, DEFAULT_MSG } from 'utils';
import { locationManageAction } from '../actions/location-manage-action';

export const initialState = {
  getLocationManage: {
    total: 0,
    locations: [],
    loading: false,
    message: {
      type: null,
      content: null
    }
  },
  getLocationByDistrictId: { locationsByDistrictId: [] }
};

export default function locationManageReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // GET (totalLocations).
    case locationManageAction.getTotalLocations.REQUEST: {
      return {
        ...state,
        getLocationManage: {
          ...state.getLocationManage,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case locationManageAction.getTotalLocations.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        getLocationManage: {
          ...state.getLocationManage,
          total: total,
          loading: false
        }
      };
    }

    case locationManageAction.getTotalLocations.FAILURE: {
      return {
        ...state,
        getLocationManage: {
          ...state.getLocationManage,
          loading: false,
          message: {
            type: null,
            content: null
          }
        }
      };
    }

    // GET (locations).
    case locationManageAction.getLocations.REQUEST: {
      return {
        ...state,
        getLocationManage: {
          ...state.getLocationManage,
          locations: [],
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case locationManageAction.getLocations.SUCCESS: {
      const { items } = response;
      const results = items.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getLocationManage: {
          ...state.getLocationManage,
          locations: results,
          loading: false
        }
      };
    }

    case locationManageAction.getLocations.FAILURE: {
      return {
        ...state,
        getLocationManage: {
          ...state.getLocationManage,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };
    }

    // GET (locationsByDistrictId).
    case locationManageAction.getLocationsByDistrictId.REQUEST: {
      return {
        ...state,
        getLocationByDistrictId: {
          ...state.getLocationByDistrictId,
          locationsByDistrictId: [],
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case locationManageAction.getLocationsByDistrictId.SUCCESS: {
      return {
        ...state,
        getLocationByDistrictId: {
          ...state.getLocationByDistrictId,
          locationsByDistrictId: response
        }
      };
    }

    case locationManageAction.getLocationsByDistrictId.FAILURE: {
      return {
        ...state,
        getLocationByDistrictId: {
          ...state.getLocationByDistrictId,
          message: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };
    }

    // CLEAN.
    case locationManageAction.CLEAN_MESSAGE: {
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
