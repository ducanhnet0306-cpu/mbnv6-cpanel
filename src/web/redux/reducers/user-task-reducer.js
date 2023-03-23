import { MSG_TYPES, DEFAULT_MSG } from 'utils';
import { userTaskAction } from '../actions/user-task-action';

export const initialState = {
  total: 0,
  userTasks: [],
  loading: false,
  addedSuccess: false,
  message: {
    type: null,
    content: null
  }
};

export default function userTaskReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    // POST (userTask).
    case userTaskAction.addUserTask.REQUEST: {
      return {
        ...state,
        addedSuccess: false,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case userTaskAction.addUserTask.SUCCESS: {
      return {
        ...state,
        addedSuccess: true,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case userTaskAction.addUserTask.FAILURE: {
      return {
        ...state,
        addedSuccess: false,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (totalUserTasks).
    case userTaskAction.getTotalUserTasks.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case userTaskAction.getTotalUserTasks.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        total: total,
        loading: false
      };
    }

    case userTaskAction.getTotalUserTasks.FAILURE: {
      return {
        ...initialState
      };
    }

    // GET (userTasks).
    case userTaskAction.getUserTasks.REQUEST: {
      return {
        ...state,
        userTasks: [],
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case userTaskAction.getUserTasks.SUCCESS: {
      const { items } = response;
      return {
        ...state,
        userTasks: items,
        loading: false
      };
    }

    case userTaskAction.getUserTasks.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // CLEAN.
    case userTaskAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };
    }

    default:
      return state;
  }
}
