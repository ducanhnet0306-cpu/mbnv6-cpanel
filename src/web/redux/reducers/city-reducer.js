import { addIndex, DEFAULT_MSG, MSG_TYPES } from 'utils';
import { cityAction } from '../actions/city-action';

export const initialState = {
  result: {
    id: 0,
    code: '',
    code_url: '',
    name: '',
    sort: 0,
    enabled: '', // Response schema does not include this property.
    postal_code: '' // Response schema does not include this property.
  },
  cities: [],
  citiesV2: [],
  districts: [],
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  },
  onDelete: false,
  city: { value: {}, _id: 0 },
  citiesConfig: { citiesConfigs: null, message: { ...DEFAULT_MSG } }
};

function cityReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // GET (city).
    case cityAction.getCity.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case cityAction.getCity.SUCCESS: {
      return {
        ...state,
        result: { ...response },
        loading: false
      };
    }

    case cityAction.getCity.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // GET (cities).
    case cityAction.getCities.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case cityAction.getCities.SUCCESS: {
      addIndex(response, 0);

      return {
        ...state,
        cities: response,
        loading: false,
        onDelete: false
      };
    }

    case cityAction.getCities.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // GET (cities v2).
    case cityAction.getCitiesV2.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case cityAction.getCitiesV2.SUCCESS: {
      addIndex(response, 0);

      return {
        ...state,
        citiesV2: response,
        loading: false,
        onDelete: false
      };
    }

    case cityAction.getCitiesV2.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // GET (districts of a specific city).
    case cityAction.getDistrictsByCityId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case cityAction.getDistrictsByCityId.SUCCESS: {
      addIndex(response, 0);

      return {
        ...state,
        districts: response,
        loading: false,
        onDelete: false
      };
    }

    case cityAction.getDistrictsByCityId.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // POST (city).
    case cityAction.addCity.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case cityAction.addCity.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        }
      };
    }

    case cityAction.addCity.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // POST (district).
    case cityAction.addDistrict.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case cityAction.addDistrict.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        }
      };
    }

    case cityAction.addDistrict.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // PUT (city/district).
    case cityAction.editCity.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case cityAction.editCity.SUCCESS: {
      delete p.type;

      return {
        ...state,
        result: { ...p },
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        }
      };
    }

    case cityAction.editCity.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // DELETE (city/district).
    case cityAction.deleteCity.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case cityAction.deleteCity.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        },
        onDelete: true
      };
    }

    case cityAction.deleteCity.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // CLEAN.
    case cityAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        open: false
      };
    }

    case cityAction.getCitiesConfig.REQUEST:
      return {
        ...state,
        citiesConfig: { citiesConfigs: null, message: { ...DEFAULT_MSG } }
      };
    case cityAction.getCitiesConfig.SUCCESS:
      return {
        ...state,
        citiesConfig: { ...state.citiesConfig, citiesConfigs: response }
      };
    case cityAction.getCitiesConfig.FAILURE:
      return {
        ...state,
        citiesConfig: {
          ...state.citiesConfig,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    default:
      return state;
  }
}

export default cityReducer;
