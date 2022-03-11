import { addIndex } from 'utils';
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
  districts: [],
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  },
  onDelete: false,
  city: { value: {}, _id: 0 }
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

    case cityAction.getCityById.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case cityAction.getCityById.SUCCESS: {
      addIndex(response, 0);

      return { ...state, city: { value: response, _id: p.id }, loading: false };
    }

    case cityAction.getCityById.FAILURE: {
      return {
        ...initialState,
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

    default:
      return state;
  }
}

export default cityReducer;
