import { action, createRequestTypes, utilAction } from '.';
import { projectServices } from 'services';
import { takeEvery } from 'redux-saga/effects';

export const projectAction = {
  getProjectsByDistrictId: {
    ...createRequestTypes('PROJECT_GET_PROJECT_BY_DISTRICT_ID')
  },
  getProject: { ...createRequestTypes('PROJECT_GET_PROJECT') },

  CLEAN_MESSAGE: 'PROJECT_CLEAN_MESSAGE',
  cleanMessage: () => action(projectAction.CLEAN_MESSAGE, {}),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = projectAction.saga;
      const items = [saga.watchGetProjectsByDistrictId, saga.watchGetProject];

      yield utilAction.watchAll(items);
    },

    *watchGetProjectsByDistrictId() {
      yield takeEvery(
        projectAction.getProjectsByDistrictId.REQUEST,
        getProjectsByDistrictId
      );
    },

    *watchGetProject() {
      yield takeEvery(projectAction.getProject.REQUEST, getProject);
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

const getProject = utilAction.bind(
  projectAction.getProject,
  projectServices.getProject
);
