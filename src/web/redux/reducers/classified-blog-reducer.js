import { addIndex } from 'utils';
import { classifiedBlogAction } from '../actions/classified-blog-action';

export const initialState = {
  result: {
    id: 0,
    code: '',
    name: '',
    salary: '',
    experience: '',
    sort: 0
  },
  classifiedBlogs: [],
  loading: false,
  open: false,
  onDelete: false,
  message: {
    type: null,
    content: null
  },
  classifiedBlog: { value: {}, _id: 0 }
};

function classifiedBlogReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // POST (classifiedBlog).
    case classifiedBlogAction.addClassifiedBlog.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case classifiedBlogAction.addClassifiedBlog.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        }
      };
    }

    case classifiedBlogAction.addClassifiedBlog.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // GET (classifiedBlog).
    case classifiedBlogAction.getClassifiedBlog.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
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
          type: 'error',
          content: error.message
        }
      };
    }

    // GET (classifiedBlogs).
    case classifiedBlogAction.getClassifiedBlogs.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case classifiedBlogAction.getClassifiedBlogs.SUCCESS: {
      addIndex(response, 0);
      return {
        ...state,
        classifiedBlogs: response.items,
        loading: false,
        onDelete: false
      };
    }

    case classifiedBlogAction.getClassifiedBlogs.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // PUT (classifiedBlog).
    case classifiedBlogAction.editClassifiedBlog.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case classifiedBlogAction.editClassifiedBlog.SUCCESS: {
      delete p.type;

      return {
        ...state,
        result: { ...p },
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        }
      };
    }

    case classifiedBlogAction.editClassifiedBlog.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // DELETE (classifiedBlog).
    case classifiedBlogAction.deleteClassifiedBlog.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case classifiedBlogAction.deleteClassifiedBlog.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        },
        onDelete: true
      };
    }

    case classifiedBlogAction.deleteClassifiedBlog.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // CLEAN.
    case classifiedBlogAction.CLEAN_MESSAGE: {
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

export default classifiedBlogReducer;
