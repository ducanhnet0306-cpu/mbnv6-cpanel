import { createRequestTypes, utilAction } from '.';
import { taskTypeStatusServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const taskTypeStatusAction = {
  getTaskTypes: { ...createRequestTypes('GET_TASK_TYPES') },
  getTaskStatus: { ...createRequestTypes('GET_TASK_STATUS') },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = taskTypeStatusAction.saga;
      const items = [saga.watchGetTaskTypes, saga.watchGetTaskStatus];

      yield utilAction.watchAll(items);
    },

    *watchGetTaskTypes() {
      yield takeEvery(taskTypeStatusAction.getTaskTypes.REQUEST, getTaskTypes);
    },

    *watchGetTaskStatus() {
      yield takeEvery(
        taskTypeStatusAction.getTaskStatus.REQUEST,
        getTaskStatus
      );
    }
  }
};

const getTaskTypes = utilAction.bind(
  taskTypeStatusAction.getTaskTypes,
  taskTypeStatusServices.getTaskTypes
);

const getTaskStatus = utilAction.bind(
  taskTypeStatusAction.getTaskStatus,
  taskTypeStatusServices.getTaskStatus
);
