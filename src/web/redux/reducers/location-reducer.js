import { MSG_TYPES, DEFAULT_MSG, SiteIds } from 'utils';
import { locationAction } from 'redux/actions';

export const initialState = {
  sites: [],
  locationTypes: [],
  locationsToMapping: [],
  getLocations: {
    loading: false,
    total: 0,
    locations: [],
    message: { ...DEFAULT_MSG }
  },
  location: null,
  mappingLocation: { loading: false, message: { ...DEFAULT_MSG } }
};

export default function locationReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    // Get sites.
    case locationAction.getSites.REQUEST:
      return { ...state, sites: [] };

    case locationAction.getSites.SUCCESS: {
      const sites = response.filter(s => s.id !== SiteIds.Muaban);
      return { ...state, sites };
    }

    // Get location types.
    case locationAction.getLocationTypes.REQUEST:
      return { ...state, locationTypes: [] };

    case locationAction.getLocationTypes.SUCCESS:
      return { ...state, locationTypes: response };

    // Get locations to mapping.
    case locationAction.getLocationsToMapping.REQUEST:
      return { ...state, locationsToMapping: [] };

    case locationAction.getLocationsToMapping.SUCCESS:
      return { ...state, locationsToMapping: response };

    // Get locations.
    case locationAction.getLocations.REQUEST:
      return {
        ...state,
        getLocations: {
          ...state.getLocations,
          loading: true,
          total: 0,
          locations: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case locationAction.getLocations.SUCCESS: {
      const { items: locations, total } = response;
      return {
        ...state,
        getLocations: {
          ...state.getLocations,
          loading: false,
          total,
          locations
        }
      };
    }

    case locationAction.getLocations.FAILURE:
      return {
        ...state,
        getLocations: {
          ...state.getLocations,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Get location by id.
    case locationAction.getLocation.REQUEST:
      return { ...state, location: null };

    case locationAction.getLocation.SUCCESS:
      return { ...state, location: response };

    // Mapping location.
    case locationAction.mappingLocation.REQUEST:
      return {
        ...state,
        mappingLocation: { loading: true, message: { ...DEFAULT_MSG } }
      };

    case locationAction.mappingLocation.SUCCESS:
      return {
        ...state,
        mappingLocation: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };

    case locationAction.mappingLocation.FAILURE:
      return {
        ...state,
        mappingLocation: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    case locationAction.RESET_STATE:
      return { ...initialState };

    default:
      return state;
  }
}
