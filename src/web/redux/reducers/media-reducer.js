import { addIndex } from 'utils';
const { mediaAction, singleMediasActions } = require('redux/actions');

const initialState = {
  medias: [],
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  }
};

function mediaReducer(state = initialState, action) {
  let res = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    case mediaAction.addMedia.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case mediaAction.addMedia.SUCCESS: {
      return {
        ...state,
        medias: res,
        loading: false,
        status: true,
        open: true,
        message: {
          type: 'success',
          content: res.message
        }
      };
    }

    case mediaAction.addMedia.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }

    //get medias by referID
    case mediaAction.getMediasByReferId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case mediaAction.getMediasByReferId.SUCCESS: {
      addIndex(res, 0);

      return {
        ...state,
        medias: res,
        loading: false,
        onDelete: false
      };
    }

    case mediaAction.getMediasByReferId.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }

    // CLEAN MESSAGE
    case singleMediasActions.CLEAN_MESSAGE: {
      return { ...state, open: false, message: { type: null, content: null } };
    }

    default:
      return state;
  }
}

export default mediaReducer;
