import { getPageInfo } from '../../utils';
import { cityAction } from '../actions/cities-action';

const initialState = {
  isFirstLoad: true,
  open: false,
  loading: false,
  message: { type: null, content: null },
  cities: {
    items: [],
    total: 0,
    page: 0,
    pageCount: 0,

    offset: 0,
    limit: 20
  },
  city: { value: {}, _id: 0 }
};

function citiesReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    // Get Cities.
    case cityAction.getCities.REQUEST:
      return {
        ...state,
        loading: true
      };

    case cityAction.getCities.SUCCESS: {
      const cities = res.filter(item => item.parent_id === 0);
      const total = cities.length;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const items = cities.slice(p.offset, p.offset + p.limit);
      return {
        ...state,
        cities: { items: items, ...p, total: total, ...pageInfo },
        loading: false
      };
    }

    case cityAction.getCities.FAILURE:
      return {
        ...state,
        cities: { ...state.getCities, loading: false, error: action.error }
      };

    // Get Cities By Id.
    case cityAction.getCityById.SUCCESS: {
      return { ...state, city: { value: res, _id: p.id }, loading: false };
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

    // PUT
    case cityAction.updateCity.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'success', content: action.response.message }
      };
    }

    case cityAction.updateCity.REQUEST: {
      return { ...state, loading: true };
    }

    case cityAction.updateCity.FAILURE: {
      return {
        ...state,
        loading: true,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // DELETE
    case cityAction.deleteCity.SUCCESS: {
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

    case cityAction.deleteCity.REQUEST: {
      return { ...state, loading: true };
    }

    case cityAction.deleteCity.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    // POST
    case cityAction.addCity.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'success', content: action.response.message }
      };
    }

    case cityAction.addCity.REQUEST: {
      return { ...state, loading: true };
    }

    case cityAction.addCity.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: 'error', content: action.error.message }
      };
    }

    default:
      return state;
  }
}

export default citiesReducer;
