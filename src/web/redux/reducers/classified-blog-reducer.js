import { MSG_TYPES, DEFAULT_MSG, getPageInfo } from 'utils';
import { classifiedBlogAction } from '../actions/classified-blog-action';

export const initialState = {
  result: {},
  total: 0,
  classifiedBlogs: [],
  pageCount: 0,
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

    // GET (totalClassifiedBlogs).
    case classifiedBlogAction.getTotalClassifiedBlogs.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case classifiedBlogAction.getTotalClassifiedBlogs.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        total: total,
        loading: false
      };
    }

    case classifiedBlogAction.getTotalClassifiedBlogs.FAILURE: {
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
        message: { ...DEFAULT_MSG }
      };
    }

    case classifiedBlogAction.getClassifiedBlogs.SUCCESS: {
      const { items } = response;
      const pageInfo = getPageInfo(p.offset, p.limit, state.total);
      const classifiedBlogs = items.map((classifiedBlog, index) => ({
        ...classifiedBlog,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        classifiedBlogs: classifiedBlogs,
        pageCount: pageInfo.pageCount,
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

    // CLEAN.
    case classifiedBlogAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        open: false,
        message: { ...DEFAULT_MSG }
      };
    }

    default:
      return state;
  }
}
