import { serviceAction } from 'redux/actions';
import { DEFAULT_MSG } from 'utils';

const initialState = {
  loading: false,
  message: DEFAULT_MSG,

  getServices: {
    serviceItems: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  allServices: [],
  getServicesBySite: []
};

export default function serviceReducer(state = initialState, action) {
  const resp = action.response || {};
  const p = action.p;

  switch (action.type) {
    // Get All.
    case serviceAction.getServices.REQUEST:
      return {
        ...state,
        getServices: {
          ...state.getServices,
          serviceItems: [],
          loading: true
        }
      };

    case serviceAction.getServices.SUCCESS:
      return {
        ...state,
        getServices: {
          ...state.getServices,
          serviceItems: resp,
          loading: false
        }
      };

    case serviceAction.getServices.FAILURE:
      return {
        ...state,
        getServices: {
          ...state.getServices,
          loading: false,
          message: { type: 'error', content: action.error.message }
        }
      };

    case serviceAction.getAllServices.REQUEST: {
      return { ...state, allServices: [] };
    }
    case serviceAction.getAllServices.SUCCESS: {
      return { ...state, allServices: resp || [] };
    }

    //get service by site
    case serviceAction.getServicesBySite.REQUEST:
      return {
        ...state,
        getServicesBySite: []
      };

    case serviceAction.getServicesBySite.SUCCESS:
      return {
        ...state,
        getServicesBySite: resp
      };

    case serviceAction.getServicesBySite.FAILURE:
      return {
        ...state,
        getServicesBySite: []
      };

    // CLEAR MESSAGE.
    case serviceAction.CLEAR_GET_SERVICES_MESSAGE:
      return {
        ...state,
        getServices: {
          ...state.getServices,
          message: { type: null, content: null }
        }
      };

    default:
      return state;
  }
}
