import { seoFAQAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  getSeoFAQs: { loading: false, faqs: [], message: { ...DEFAULT_MSG } },
  modifySeoFAQ: { loading: false, message: { ...DEFAULT_MSG } },
  deleteSeoFAQ: { loading: false, message: { ...DEFAULT_MSG } }
};

export default function seoFAQReducer(state = initialState, action) {
  const { response, error } = action;

  switch (action.type) {
    case seoFAQAction.getSeoFAQs.REQUEST: {
      return {
        ...state,
        getSeoFAQs: {
          ...state.getSeoFAQs,
          loading: true,
          faqs: [],
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case seoFAQAction.getSeoFAQs.SUCCESS: {
      return {
        ...state,
        getSeoFAQs: { ...state.getSeoFAQs, loading: false, faqs: response }
      };
    }

    case seoFAQAction.getSeoFAQs.FAILURE: {
      return {
        ...state,
        getSeoFAQs: {
          ...state.getSeoFAQs,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }

    case seoFAQAction.addSeoFAQ.REQUEST:
    case seoFAQAction.editSeoFAQ.REQUEST: {
      return {
        ...state,
        modifySeoFAQ: { loading: true, message: { ...DEFAULT_MSG } }
      };
    }

    case seoFAQAction.addSeoFAQ.SUCCESS:
    case seoFAQAction.editSeoFAQ.SUCCESS: {
      return {
        ...state,
        modifySeoFAQ: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    }

    case seoFAQAction.addSeoFAQ.FAILURE:
    case seoFAQAction.editSeoFAQ.FAILURE: {
      return {
        ...state,
        modifySeoFAQ: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }

    case seoFAQAction.deleteSeoFAQ.REQUEST: {
      return {
        ...state,
        deleteSeoFAQ: { loading: true, message: { ...DEFAULT_MSG } }
      };
    }

    case seoFAQAction.deleteSeoFAQ.SUCCESS: {
      return {
        ...state,
        deleteSeoFAQ: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    }

    case seoFAQAction.deleteSeoFAQ.FAILURE: {
      return {
        ...state,
        deleteSeoFAQ: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }

    case seoFAQAction.RESET: {
      return { ...initialState };
    }

    default:
      return state;
  }
}
