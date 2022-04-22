import { addIndex } from 'utils';
const { mediaAction, singleMediasActions } = require('redux/actions');

const initialState = {
  uploadImage: null,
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

    // clear uploadImage
    case mediaAction.clearUploadImage.type: {
      return {
        ...state,
        uploadImage: null
      };
    }

    // begin upload image
    case mediaAction.clearUploadImage.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case mediaAction.uploadImage.SUCCESS: {
      return {
        ...state,
        uploadImage: res,
        loading: false
      };
    }

    case mediaAction.uploadImage.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }
    // end upload image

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
    case mediaAction.getMediasByReferId.REQUEST:
    case mediaAction.getMediasByReferTypeIdAndReferId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case mediaAction.getMediasByReferId.SUCCESS:
    case mediaAction.getMediasByReferTypeIdAndReferId.SUCCESS: {
      addIndex(res, 0);

      return {
        ...state,
        medias: res,
        loading: false,
        onDelete: false
      };
    }

    case mediaAction.getMediasByReferId.FAILURE:
    case mediaAction.getMediasByReferTypeIdAndReferId.FAILURE: {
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
