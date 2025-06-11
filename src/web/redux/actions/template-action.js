import { action, createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { templateServices } from 'services';

const PREFIX = 'TEMPLATE_';

export const templateAction = {
  getTemplates: { ...createRequestTypes(PREFIX + 'GET_TEMPLATES') },
  deleteTemplate: { ...createRequestTypes(PREFIX + 'DELETE_TEMPLATE') },
  getTemplate: { ...createRequestTypes(PREFIX + 'GET_TEMPLATE') },
  addTemplate: { ...createRequestTypes(PREFIX + 'ADD_TEMPLATE') },
  editTemplate: { ...createRequestTypes(PREFIX + 'EDIT_TEMPLATE') },
  getTotalTemplates: { ...createRequestTypes(PREFIX + 'GET_TOTAL_TEMPLATES') },
  CLEAR_MODIFY: PREFIX + 'CLEAR_MODIFY',
  clearModify: () => action(templateAction.CLEAR_MODIFY),
  CLEAR_GET_LIST: PREFIX + 'CLEAR_GET_LIST',
  clearGetList: () => action(templateAction.CLEAR_GET_LIST),

  // Saga watchers.
  saga: {
    *watchAll() {
      const saga = templateAction.saga;
      const items = [
        saga.watchGetTemplates,
        saga.watchDeleteTemplate,
        saga.watchGetTemplate,
        saga.watchAddTemplate,
        saga.watchEditTemplate,
        saga.watchGetTotalTemplates
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetTemplates() {
      yield takeEvery(templateAction.getTemplates.REQUEST, getTemplates);
    },

    *watchDeleteTemplate() {
      yield takeEvery(templateAction.deleteTemplate.REQUEST, deleteTemplate);
    },

    *watchGetTemplate() {
      yield takeEvery(templateAction.getTemplate.REQUEST, getTemplate);
    },

    *watchAddTemplate() {
      yield takeEvery(templateAction.addTemplate.REQUEST, addTemplate);
    },

    *watchEditTemplate() {
      yield takeEvery(templateAction.editTemplate.REQUEST, editTemplate);
    },
    *watchGetTotalTemplates() {
      yield takeEvery(
        templateAction.getTotalTemplates.REQUEST,
        getTotalTemplates
      );
    }
  }
};

const getTemplates = utilAction.bind(
  templateAction.getTemplates,
  templateServices.getTemplates
);

const deleteTemplate = utilAction.bind(
  templateAction.deleteTemplate,
  templateServices.deleteTemplate
);

const getTemplate = utilAction.bind(
  templateAction.getTemplate,
  templateServices.getTemplate
);

const addTemplate = utilAction.bind(
  templateAction.addTemplate,
  templateServices.addTemplate
);

const editTemplate = utilAction.bind(
  templateAction.editTemplate,
  templateServices.editTemplate
);

const getTotalTemplates = utilAction.bind(
  templateAction.getTotalTemplates,
  templateServices.getTotalTemplates
);
