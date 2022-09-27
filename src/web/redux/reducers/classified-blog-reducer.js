import { MSG_TYPES, DEFAULT_MSG } from 'utils';
import { classifiedBlogAction } from '../actions/classified-blog-action';

export const initialState = {
  result: {},
  total: 0,
  classifiedBlogs: [],
  loading: false,
  open: false,
  onDelete: false,
  message: {
    type: null,
    content: null
  }
};

export default function classifiedBlogReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // POST (classifiedBlog).
    case classifiedBlogAction.addClassifiedBlog.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case classifiedBlogAction.addClassifiedBlog.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case classifiedBlogAction.addClassifiedBlog.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (classifiedBlog).
    case classifiedBlogAction.getClassifiedBlog.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case classifiedBlogAction.getClassifiedBlog.SUCCESS: {
      return {
        ...state,
        result: { ...response },
        loading: false
      };
    }

    case classifiedBlogAction.getClassifiedBlog.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (classifiedBlogs).
    case classifiedBlogAction.getClassifiedBlogs.REQUEST: {
      return {
        ...state,
        loading: true,
        total: 0,
        message: { ...DEFAULT_MSG }
      };
    }

    case classifiedBlogAction.getClassifiedBlogs.SUCCESS: {
      const { total, items } = response;
      return {
        ...state,
        total: total,
        classifiedBlogs: items,
        loading: false,
        onDelete: false
      };
    }

    case classifiedBlogAction.getClassifiedBlogs.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // PUT (classifiedBlog).
    case classifiedBlogAction.editClassifiedBlog.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case classifiedBlogAction.editClassifiedBlog.SUCCESS: {
      return {
        ...state,
        result: { ...p },
        loading: false,
        open: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case classifiedBlogAction.editClassifiedBlog.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // DELETE (classifiedBlog).
    case classifiedBlogAction.deleteClassifiedBlog.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case classifiedBlogAction.deleteClassifiedBlog.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message },
        onDelete: true
      };
    }

    case classifiedBlogAction.deleteClassifiedBlog.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    default:
      return state;
  }
}
