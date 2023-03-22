import { action, createRequestTypes, utilAction } from '.';
import { userTaskServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const userTaskAction = {
  addUserTask: { ...createRequestTypes('ADD_USER_TASK') },
  getUserTasks: { ...createRequestTypes('GET_USER_TASKS') },
  getTotalUserTasks: {
    ...createRequestTypes('GET_TOTAL_USER_TASKS')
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
        saga.watchGetTotalUserTasks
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
