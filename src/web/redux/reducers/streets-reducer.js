import { addIndex } from 'utils';
import { streetAction } from 'redux/actions';

export const initialState = {
  streets: [],
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  },
  onDelete: false
};

function streetReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    case streetAction.getStreetsByDistrictId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case streetAction.getStreetsByDistrictId.SUCCESS: {
      addIndex(response, 0);

      return {
        ...state,
        streets: response,
        loading: false,
        onDelete: false
      };
    }

    case streetAction.getStreetsByDistrictId.FAILURE: {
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
    case streetAction.CLEAN_MESSAGE: {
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

export default streetReducer;
