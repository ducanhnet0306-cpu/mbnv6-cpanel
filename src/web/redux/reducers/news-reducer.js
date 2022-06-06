import { newsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

export const initialState = {
  getCategoriesConfig: { ...apiState },
  filterNews: { ...apiState },
  deleteNews: { ...apiState },
  focusesNews: { ...apiState },
  getNews: { ...apiState },
  updateNews: { ...apiState },
  addNews: { ...apiState },
  filterNewsFocuses: { ...apiState },
  deleteNewsFocuses: { ...apiState },
  loadNews: { ...apiState }
};

function newsReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    case newsAction.resetState.type: {
      return initialState;
    }

    // getCategoriesConfig
    case newsAction.getCategoriesConfig.REQUEST: {
      return {
        ...state,
        getCategoriesConfig: { ...apiState, loading: true }
      };
    }

    case newsAction.getCategoriesConfig.SUCCESS: {
      return {
        ...state,
        getCategoriesConfig: { ...apiState, result: response }
      };
    }

    case newsAction.getCategoriesConfig.FAILURE: {
      return {
        ...state,
        getCategoriesConfig: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // filterNews
    case newsAction.filterNews.REQUEST: {
      return {
        ...state,
        filterNews: { ...apiState, loading: true }
      };
    }

    case newsAction.filterNews.SUCCESS: {
      return {
        ...state,
        filterNews: { ...apiState, result: response }
      };
    }

    case newsAction.filterNews.FAILURE: {
      return {
        ...state,
        filterNews: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // deleteNews
    case newsAction.deleteNews.REQUEST: {
      return {
        ...state,
        deleteNews: { ...apiState, loading: true }
      };
    }

    case newsAction.deleteNews.SUCCESS: {
      return {
        ...state,
        deleteNews: { ...apiState, result: response }
      };
    }

    case newsAction.deleteNews.FAILURE: {
      return {
        ...state,
        deleteNews: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // focusesNews
    case newsAction.focusesNews.REQUEST: {
      return {
        ...state,
        focusesNews: { ...apiState, loading: true }
      };
    }

    case newsAction.focusesNews.SUCCESS: {
      return {
        ...state,
        focusesNews: { ...apiState, result: response }
      };
    }

    case newsAction.focusesNews.FAILURE: {
      return {
        ...state,
        focusesNews: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getNews
    case newsAction.getNews.REQUEST: {
      return {
        ...state,
        getNews: { ...apiState, loading: true }
      };
    }

    case newsAction.getNews.SUCCESS: {
      return {
        ...state,
        getNews: { ...apiState, result: response }
      };
    }

    case newsAction.getNews.FAILURE: {
      return {
        ...state,
        getNews: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // updateNews
    case newsAction.updateNews.REQUEST: {
      return {
        ...state,
        updateNews: { ...apiState, loading: true }
      };
    }

    case newsAction.updateNews.SUCCESS: {
      return {
        ...state,
        updateNews: { ...apiState, result: response }
      };
    }

    case newsAction.updateNews.FAILURE: {
      return {
        ...state,
        updateNews: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // addNews
    case newsAction.addNews.REQUEST: {
      return {
        ...state,
        addNews: { ...apiState, loading: true }
      };
    }

    case newsAction.addNews.SUCCESS: {
      return {
        ...state,
        addNews: { ...apiState, result: response }
      };
    }

    case newsAction.addNews.FAILURE: {
      return {
        ...state,
        addNews: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // filterNewsFocuses
    case newsAction.filterNewsFocuses.REQUEST: {
      return {
        ...state,
        filterNewsFocuses: { ...apiState, loading: true }
      };
    }

    case newsAction.filterNewsFocuses.SUCCESS: {
      return {
        ...state,
        filterNewsFocuses: { ...apiState, result: response }
      };
    }

    case newsAction.filterNewsFocuses.FAILURE: {
      return {
        ...state,
        filterNewsFocuses: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // deleteNewsFocuses
    case newsAction.deleteNewsFocuses.REQUEST: {
      return {
        ...state,
        deleteNewsFocuses: { ...apiState, loading: true }
      };
    }

    case newsAction.deleteNewsFocuses.SUCCESS: {
      return {
        ...state,
        deleteNewsFocuses: { ...apiState, result: response }
      };
    }

    case newsAction.deleteNewsFocuses.FAILURE: {
      return {
        ...state,
        deleteNewsFocuses: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    case newsAction.loadNews.REQUEST:
      return { ...state, loadNews: { ...DEFAULT_MSG } };

    case newsAction.loadNews.SUCCESS:
      return {
        ...state,
        loadNews: {
          type: MSG_TYPES.SUCCESS,
          content: 'Áp dụng thành công'
        }
      };
    case newsAction.loadNews.FAILURE:
      return {
        ...state,
        loadNews: {
          type: MSG_TYPES.ERROR,
          content: action.error?.message
        }
      };

    default:
      return state;
  }
}

export default newsReducer;
