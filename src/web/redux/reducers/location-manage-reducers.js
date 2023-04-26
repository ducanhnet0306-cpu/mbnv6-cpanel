import { MSG_TYPES, DEFAULT_MSG } from 'utils';
import { locationManageAction } from '../actions/location-manage-action';

export const initialState = {
  total: 0,
  locations: [],
  locationsByDistrictId: [],
  loading: false,
  message: {
    type: null,
    content: null
  }
};

export default function locationManageReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    // GET (totalLocations).
    case locationManageAction.getTotalLocations.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case locationManageAction.getTotalLocations.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        total: total,
        loading: false
      };
    }

    case locationManageAction.getTotalLocations.FAILURE: {
      return {
        ...initialState,
        message: {
          type: null,
          content: null
        }
      };
    }

    // GET (locations).
    case locationManageAction.getLocations.REQUEST: {
      return {
        ...state,
        locations: [],
        loading: true,
        message: { ...DEFAULT_MSG }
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
        locations: results,
        loading: false
      };
    }

    case locationManageAction.getLocations.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (locationsByDistrictId).
    case locationManageAction.getLocationsByDistrictId.REQUEST: {
      return {
        ...state,
        locationsByDistrictId: [],
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case locationManageAction.getLocationsByDistrictId.SUCCESS: {
      return {
        ...state,
        locationsByDistrictId: response,
        loading: false
      };
    }

    case locationManageAction.getLocationsByDistrictId.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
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
