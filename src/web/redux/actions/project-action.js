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

  filterProjects: { ...createRequestTypes('PROJECT_FILTER_PROJECTS') },
  deleteProject: { ...createRequestTypes('PROJECT_DELETE_PROJECT') },
  publishProject: { ...createRequestTypes('PROJECT_PUBLISH_PROJECT') },
  fetchProject: { ...createRequestTypes('PROJECT_FETCH_PROJECT') },
  updateProject: { ...createRequestTypes('PROJECT_UPDATE_PROJECT') },
  addProject: { ...createRequestTypes('PROJECT_ADD_PROJECT') },
  resetState: { type: 'PROJECT_INIT' },

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = projectAction.saga;
      const items = [
        saga.watchGetProjectsByDistrictId,
        saga.watchGetProject,
        saga.watchFilterProjects,
        saga.watchDeleteProject,
        saga.watchPublishProject,
        saga.watchfetchProject,
        saga.watchUpdateProject,
        saga.watchAddProject
      ];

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
    },

    *watchFilterProjects() {
      yield takeEvery(projectAction.filterProjects.REQUEST, filterProjects);
    },

    *watchDeleteProject() {
      yield takeEvery(projectAction.deleteProject.REQUEST, deleteProject);
    },

    *watchPublishProject() {
      yield takeEvery(projectAction.publishProject.REQUEST, publishProject);
    },

    *watchfetchProject() {
      yield takeEvery(projectAction.fetchProject.REQUEST, fetchProject);
    },

    *watchUpdateProject() {
      yield takeEvery(projectAction.updateProject.REQUEST, updateProject);
    },

    *watchAddProject() {
      yield takeEvery(projectAction.addProject.REQUEST, addProject);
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

const filterProjects = utilAction.bind(
  projectAction.filterProjects,
  projectServices.filterProjects
);

const deleteProject = utilAction.bind(
  projectAction.deleteProject,
  projectServices.deleteProject
);

const publishProject = utilAction.bind(
  projectAction.publishProject,
  projectServices.publishProject
);

const fetchProject = utilAction.bind(
  projectAction.fetchProject,
  projectServices.fetchProject
);

const updateProject = utilAction.bind(
  projectAction.updateProject,
  projectServices.updateProject
);

const addProject = utilAction.bind(
  projectAction.addProject,
  projectServices.addProject
);
