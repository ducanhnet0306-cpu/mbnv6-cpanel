import { addIndex, getPageInfo } from '../../utils';
import { userRoleAction } from '../actions/userRole-action';

export const initialState = {
  id: 0,
  keyword: '',
  offset: 0,
  limit: 5,
  results: {
    items: [],
    total: 0,
    page: 0,
    pageCount: 0
  },
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  },
  onDelete: false
};

function userRoleReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  console.log('action', action);

  switch (type) {
    // GET.
    case userRoleAction.getRolesByUserId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case userRoleAction.getRolesByUserId.SUCCESS: {
      delete p.type;

      let { id, offset, limit } = p;
      let { roles, total } = response;
      let pageInfo = getPageInfo(offset, limit, total);

      addIndex(roles, offset);

      return {
        ...state,
        ...p,
        results: {
          items: roles,
          total: total,
          ...pageInfo
        },
        loading: false,
        onDelete: false
      };
    }

    case userRoleAction.getRolesByUserId.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // POST.
    case userRoleAction.addUserRole.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case userRoleAction.addUserRole.SUCCESS: {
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

    case userRoleAction.addUserRole.FAILURE: {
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

    // DELETE.
    case userRoleAction.deleteUserRole.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case userRoleAction.deleteUserRole.SUCCESS: {
      let {
        offset,
        limit,
        results: { total, page, pageCount }
      } = state;
      let _offset =
        total % limit === 1 && page === pageCount ? offset - limit : offset;

      console.log('total', total);
      console.log('_offset', _offset);
      return {
        ...state,
        offset: _offset,
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        },
        onDelete: true
      };
    }

    case userRoleAction.deleteUserRole.FAILURE: {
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
    case userRoleAction.CLEAN_MESSAGE: {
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

export default userRoleReducer;
