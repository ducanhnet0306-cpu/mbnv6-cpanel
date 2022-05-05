import { seoTypeAction } from 'redux/actions';
import { MSG_TYPES } from 'utils';

const initialState = {
  seoTypes: [],

  loading: false,
  message: {
    type: undefined,
    content: undefined
  }
};

function seoTypeReducer(state = initialState, action) {
  let { type, error, response } = action;

  switch (type) {
    case seoTypeAction.getSeoTypes.REQUEST: {
      return {
        ...state,
        seoTypes: initialState.seoTypes,
        loading: true,
        message: initialState.message
      };
    }
    case seoTypeAction.getSeoTypes.SUCCESS: {
      return {
        ...state,
        seoTypes: response,
        loading: false,
        message: initialState.message
      };
    }
    case seoTypeAction.getSeoTypes.FAILURE: {
      return {
        ...state,
        seoTypes: initialState.seoTypes,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }
    default:
      return state;
  }
}
export default seoTypeReducer;
