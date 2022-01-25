import { DEFAULT_MSG, MSG_TYPES } from 'utils';
import { cityAction, singleCityActions } from 'redux/actions';

const initialState = {
  isFirstLoad: true,
  open: false,
  loading: false,
  isState: false,
  message: { type: null, content: null },
  cities: { items: [], _id: 0 },
  district: {
    value: {},
    _id: 0,
    page: 0,
    pageCount: 0,
    total: 0
  },

  getCities: { loading: false, response: undefined, error: undefined }
};

function citiesReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    //Get District.
    case cityAction.getDistrictByParentId.SUCCESS: {
      return {
        ...state,
        cities: { items: res, _id: p.id },
        loading: false,
        isFirstLoad: false,
        isState: true
      };
    }
    case cityAction.getDistrictByParentId.REQUEST: {
      return { ...state, loading: false, open: false };
    }

    case cityAction.getDistrictByParentId.FAILURE: {
      return {
        ...state,
        loading: false,
        isFirstLoad: false,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // Get Cities.
    case cityAction.getCities.REQUEST:
      return {
        ...state,
        getCities: { ...state.getCities, loading: true, error: undefined }
      };

    case cityAction.getCities.SUCCESS:
      return {
        ...state,
        getCities: {
          ...state.getCities,
          response: res.filter(item => item.parent_id == 0),
          loading: true,
          error: undefined
        }
      };

    case cityAction.getCities.FAILURE:
      return {
        ...state,
        getCities: { ...state.getCities, loading: false, error: action.error }
      };

    // Get Cities By Id.
    case cityAction.getCityById.SUCCESS: {
      return { ...state, district: { value: res, _id: p.id }, loading: false };
    }

    case cityAction.getCityById.REQUEST: {
      return { ...state, loading: true, open: false };
    }

    case cityAction.getCityById.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // Edit.
    case cityAction.editCityById.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'success', content: action.response.message }
      };
    }

    case cityAction.editCityById.REQUEST: {
      return { ...state, loading: true };
    }

    case cityAction.editCityById.FAILURE: {
      return {
        ...state,
        loading: true,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // DELETE.
    case cityAction.deleteCityById.SUCCESS: {
      return {
        ...state,
        cities: {
          ...state.cities,
          items: [...state.cities.items.filter(item => item.id != p.id)]
        },
        loading: false,
        open: true,
        message: { type: 'success', content: action.response.message }
      };
    }

    case cityAction.deleteCityById.REQUEST: {
      return { ...state, loading: true };
    }

    case cityAction.deleteCityById.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // Add District.
    case cityAction.addDistrict.REQUEST:
      return { ...state, loading: true };

    case cityAction.addDistrict.SUCCESS:
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'success', content: action.response.message }
      };
    case cityAction.addDistrict.FAILURE:
      return {
        ...state,
        addDistrict: {
          loading: false,
          message: { type: 'error', content: action.error.message }
        }
      };

    // CLEAN MESSAGE.
    case singleCityActions.CLEAN_MESSAGE: {
      return { ...state, open: false, message: { type: null, content: null } };
    }

    default:
      return state;
  }
}

export default citiesReducer;
