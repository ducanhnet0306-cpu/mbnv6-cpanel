import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { categoryServices } from 'services';

export const categoryAction = {
  majors: { ...createRequestTypes('CATEGORY_MAJORS') },
  getByParent: { ...createRequestTypes('CATEGORY_GET_BY_PARENT') },
  getCategoriesByFlowId: { ...createRequestTypes('CATEGORY_GET_BY_FLOW_ID') },
  updateCategoryFlowById: {
    ...createRequestTypes('CATEGORY_UPDATE_CATEGORY_FLOW_BY_ID')
  },
  CLEAN_MESSAGE: 'CATEGORY_CLEAN_MESSAGE',
  cleanMessage: () => action(categoryAction.CLEAN_MESSAGE, {}),
  CLEAN_DATA: 'CATEGORY_CLEAN_DATA',
  cleanData: () => action(categoryAction.CLEAN_DATA, {}),
  saga: {
    *watchAll() {
      const saga = categoryAction.saga;
      const items = [
        saga.watchGetCategoriesByFlowId,
        saga.watchUpdateCategoryFlowById
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetCategoriesByFlowId() {
      yield takeEvery(
        categoryAction.getCategoriesByFlowId.REQUEST,
        getCategoriesByFlowId
      );
    },

    *watchUpdateCategoryFlowById() {
      yield takeEvery(
        categoryAction.updateCategoryFlowById.REQUEST,
        updateCategoryFlowById
      );
    },

    *watchCleanMessage() {
      yield takeEvery(categoryAction.CLEAN_MESSAGE, cleanMessage);
    },

    *watchCleanData() {
      yield takeEvery(categoryAction.CLEAN_DATA, cleanData);
    }
  }
};

const getCategoriesByFlowId = utilAction.bind(
  categoryAction.getCategoriesByFlowId,
  categoryServices.getCategoriesByFlowId
);

const updateCategoryFlowById = utilAction.bind(
  categoryAction.updateCategoryFlowById,
  categoryServices.updateCategoryFlowById
);
