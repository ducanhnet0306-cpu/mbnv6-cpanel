import { action, createRequestTypes, utilAction } from '.';
import { projectServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const projectAction = {
  getProjectsByDistrictId: {
    ...createRequestTypes('PROJECT_GET_PROJECT_BY_DISTRICT_ID')
  },

  CLEAN_MESSAGE: 'PROJECT_CLEAN_MESSAGE',
  cleanMessage: () => action(projectAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = projectAction.saga;
      const items = [saga.watchGetProjectsByDistrictId];

      yield utilAction.watchAll(items);
    },

    *watchGetProjectsByDistrictId() {
      yield takeEvery(
        projectAction.getProjectsByDistrictId.REQUEST,
        getProjectsByDistrictId
      );
    },

    *watchCleanMessage() {
      yield takeEvery(projectAction.CLEAN_MESSAGE, cleanMessage);
    }
  }
};

const getProjectsByDistrictId = utilAction.bind(
  projectAction.getProjectsByDistrictId,
  projectServices.getProjectsByDistrictId
);
