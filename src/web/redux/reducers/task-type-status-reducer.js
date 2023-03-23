import { MSG_TYPES, DEFAULT_MSG } from 'utils';
import { taskTypeStatusAction } from '../actions/task-type-status-action';

export const initialState = {
  result: {},
  taskTypes: [],
  taskStatus: [],
  loading: false,
  message: {
    type: null,
    content: null
  }
};

export default function taskTypeStatusReducer(state = initialState, action) {
  let { type, response, error } = action;

  switch (type) {
    // GET (taskTypes).
    case taskTypeStatusAction.getTaskTypes.REQUEST: {
      return {
        ...state,
        taskTypes: [],
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case taskTypeStatusAction.getTaskTypes.SUCCESS: {
      return {
        ...state,
        taskTypes: response,
        loading: false
      };
    }

    case taskTypeStatusAction.getTaskTypes.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // GET (taskStatus).
    case taskTypeStatusAction.getTaskStatus.REQUEST: {
      return {
        ...state,
        taskStatus: [],
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case taskTypeStatusAction.getTaskStatus.SUCCESS: {
      return {
        ...state,
        taskStatus: response,
        loading: false,
        deletedSuccess: false
      };
    }

    case taskTypeStatusAction.getTaskStatus.FAILURE: {
      return {
        ...initialState,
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
