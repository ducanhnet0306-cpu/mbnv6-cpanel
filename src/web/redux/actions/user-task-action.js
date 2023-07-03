import { action, createRequestTypes, utilAction } from '.';
import { userTaskServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const userTaskAction = {
  addUserTask: { ...createRequestTypes('USER_TASKS_ADD_USER_TASK') },
  getUserTasks: { ...createRequestTypes('USER_TASKS_GET_USER_TASKS') },
  getTotalUserTasks: {
    ...createRequestTypes('USER_TASKS_GET_TOTAL_USER_TASKS')
  },
  editUserTask: { ...createRequestTypes('USER_TASKS_EDIT_USER_TASKS') },
  deleteUserTask: { ...createRequestTypes('USER_TASKS_DELETE_USER_TASKS') },
  getUserTask: { ...createRequestTypes('USER_TASKS_GET_USER_TASK') },
  getTaskQuantity: { ...createRequestTypes('USER_TASKS_GET_TASK_QUANTITY') },
  getUserTasksManage: {
    ...createRequestTypes('USER_TASKS_GET_USER_TASKS_MANAGE')
  },
  getTotalUserTasksManage: {
    ...createRequestTypes('USER_TASKS_GET_USER_TASKS_MANAGE_TOTAL')
  },

  CLEAN_MESSAGE: 'USER_TASK_CLEAN_MESSAGE',
  cleanMessage: () => action(userTaskAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = userTaskAction.saga;
      const items = [
        saga.watchAddUserTask,
        saga.watchGetUserTasks,
        saga.watchGetTotalUserTasks,
        saga.watchEditUserTasks,
        saga.watchDeleteUserTasks,
        saga.watchGetUserTask,
        saga.watchGetTaskQuantity,
        saga.watchGetUserTasksManage,
        saga.watchGetTotalUserTasksManage
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddUserTask() {
      yield takeEvery(userTaskAction.addUserTask.REQUEST, addUserTask);
    },

    *watchGetUserTasks() {
      yield takeEvery(userTaskAction.getUserTasks.REQUEST, getUserTasks);
    },

    *watchGetTotalUserTasks() {
      yield takeEvery(
        userTaskAction.getTotalUserTasks.REQUEST,
        getTotalUserTasks
      );
    },

    *watchEditUserTasks() {
      yield takeEvery(userTaskAction.editUserTask.REQUEST, editUserTask);
    },

    *watchDeleteUserTasks() {
      yield takeEvery(userTaskAction.deleteUserTask.REQUEST, deleteUserTask);
    },

    *watchGetUserTask() {
      yield takeEvery(userTaskAction.getUserTask.REQUEST, getUserTask);
    },

    *watchGetTaskQuantity() {
      yield takeEvery(userTaskAction.getTaskQuantity.REQUEST, getTaskQuantity);
    },

    *watchGetUserTasksManage() {
      yield takeEvery(
        userTaskAction.getUserTasksManage.REQUEST,
        getUserTasksManage
      );
    },

    *watchGetTotalUserTasksManage() {
      yield takeEvery(
        userTaskAction.getTotalUserTasksManage.REQUEST,
        getTotalUserTasksManage
      );
    }
  }
};

const addUserTask = utilAction.bind(
  userTaskAction.addUserTask,
  userTaskServices.addUserTask
);

const getUserTasks = utilAction.bind(
  userTaskAction.getUserTasks,
  userTaskServices.getUserTasks
);

const getTotalUserTasks = utilAction.bind(
  userTaskAction.getTotalUserTasks,
  userTaskServices.getTotalUserTasks
);

const editUserTask = utilAction.bind(
  userTaskAction.editUserTask,
  userTaskServices.editUserTask
);

const deleteUserTask = utilAction.bind(
  userTaskAction.deleteUserTask,
  userTaskServices.deleteUserTask
);

const getUserTask = utilAction.bind(
  userTaskAction.getUserTask,
  userTaskServices.getUserTask
);

const getTaskQuantity = utilAction.bind(
  userTaskAction.getTaskQuantity,
  userTaskServices.getTaskQuantity
);

const getUserTasksManage = utilAction.bind(
  userTaskAction.getUserTasksManage,
  userTaskServices.getUserTasksManage
);

const getTotalUserTasksManage = utilAction.bind(
  userTaskAction.getTotalUserTasksManage,
  userTaskServices.getTotalUserTasksManage
);
