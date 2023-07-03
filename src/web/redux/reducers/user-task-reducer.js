import { MSG_TYPES, DEFAULT_MSG } from 'utils';
import { userTaskAction } from '../actions/user-task-action';

export const initialState = {
  total: 0,
  userTasks: [],
  userTask: {},
  userTasksManage: [],
  totalManage: 0,
  taskQuantity: [],
  loading: false,
  addedSuccess: false,
  isAddFailed: false,
  deleteSuccess: false,
  message: { ...DEFAULT_MSG }
};

export default function userTaskReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;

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
        isAddFailed: true,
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
        message: { ...DEFAULT_MSG },
        deleteSuccess: false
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
        ...initialState,
        message: {
          type: null,
          content: ''
        }
      };
    }

    // GET (userTasks).
    case userTaskAction.getUserTasks.REQUEST: {
      return {
        ...state,
        userTasks: [],
        loading: true,
        message: { ...DEFAULT_MSG },
        deleteSuccess: false
      };
    }

    case userTaskAction.getUserTasks.SUCCESS: {
      const { items } = response;
      const userTasksList = items.map((userTask, index) => ({
        ...userTask,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        userTasks: userTasksList,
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

    //EDIT
    case userTaskAction.editUserTask.REQUEST:
      return {
        ...state,
        message: { ...DEFAULT_MSG },
        loading: true
      };

    case userTaskAction.editUserTask.SUCCESS:
      return {
        ...state,
        message: { type: MSG_TYPES.SUCCESS, content: response.message },
        loading: false
      };

    case userTaskAction.editUserTask.FAILURE:
      return {
        ...state,
        message: { type: MSG_TYPES.ERROR, content: error?.message },
        loading: false
      };

    //DELETE
    case userTaskAction.deleteUserTask.REQUEST:
      return {
        ...state,
        deleteSuccess: false,
        message: { ...DEFAULT_MSG },
        loading: true
      };

    case userTaskAction.deleteUserTask.SUCCESS:
      return {
        ...state,
        deleteSuccess: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message },
        loading: false
      };

    case userTaskAction.deleteUserTask.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    //GET USER TASK
    case userTaskAction.getUserTask.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        userTask: {}
      };

    case userTaskAction.getUserTask.SUCCESS:
      return {
        ...state,
        loading: false,
        userTask: response
      };

    case userTaskAction.getUserTask.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    case userTaskAction.getTaskQuantity.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        taskQuantity: []
      };

    case userTaskAction.getTaskQuantity.SUCCESS:
      return {
        ...state,
        loading: false,
        taskQuantity: response
      };

    case userTaskAction.getTaskQuantity.FAILURE:
      return {
        ...state,
        loading: false
      };

    case userTaskAction.getUserTasksManage.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        userTasksManage: []
      };

    case userTaskAction.getUserTasksManage.SUCCESS: {
      const { items } = response;
      const userTasksManageList = items.map((userTask, index) => ({
        ...userTask,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        userTasksManage: userTasksManageList
      };
    }

    case userTaskAction.getUserTasksManage.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    case userTaskAction.getTotalUserTasksManage.REQUEST:
      return {
        ...state,
        totalManage: 0
      };

    case userTaskAction.getTotalUserTasksManage.SUCCESS:
      return {
        ...state,
        totalManage: response.total
      };

    case userTaskAction.getTotalUserTasksManage.FAILURE:
      return {
        ...state
      };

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
