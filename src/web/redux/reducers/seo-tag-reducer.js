import { DEFAULT_MSG, MSG_TYPES } from 'utils';
const { seoTagAction } = require('redux/actions');

export const initialState = {
  seoTag: null,
  total: 0,
  seoTags: [],
  loading: false,
  deletedSuccess: false,
  message: {
    type: null,
    content: null
  },
  modified: false
};

export default function seoTagReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    // POST (seoTag).
    case seoTagAction.addSeoTag.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        modified: false
      };
    }

    case seoTagAction.addSeoTag.SUCCESS: {
      return {
        ...state,
        loading: false,
        modified: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case seoTagAction.addSeoTag.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (seoTag).
    case seoTagAction.getSeoTag.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        seoTag: null
      };
    }

    case seoTagAction.getSeoTag.SUCCESS: {
      return {
        ...state,
        seoTag: { ...response },
        loading: false
      };
    }

    case seoTagAction.getSeoTag.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (totalseoTag).
    case seoTagAction.getSeoTagsTotal.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case seoTagAction.getSeoTagsTotal.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        total: total,
        loading: false
      };
    }

    case seoTagAction.getSeoTagsTotal.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (seoTags).
    case seoTagAction.getSeoTagsListing.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case seoTagAction.getSeoTagsListing.SUCCESS: {
      const { items } = response;
      return {
        ...state,
        seoTags: items,
        loading: false,
        deletedSuccess: false
      };
    }

    case seoTagAction.getSeoTagsListing.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // PUT (seoTag).
    case seoTagAction.putSeoTag.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        modified: false
      };
    }

    case seoTagAction.putSeoTag.SUCCESS: {
      return {
        ...state,
        loading: false,
        modified: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case seoTagAction.putSeoTag.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    case seoTagAction.putRefreshTag.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        modified: false
      };
    }

    case seoTagAction.putRefreshTag.SUCCESS: {
      return {
        ...state,
        loading: false,
        modified: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case seoTagAction.putRefreshTag.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // DELETE (seoTag).
    case seoTagAction.deleteSeoTag.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case seoTagAction.deleteSeoTag.SUCCESS: {
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message },
        deletedSuccess: true
      };
    }

    case seoTagAction.deleteSeoTag.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // CLEAN.
    case seoTagAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG },
        modified: false
      };
    }

    default:
      return state;
  }
}
