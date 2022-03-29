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

  addCategory: { ...createRequestTypes('CATEGORY_ADD_CATEGORY') },
  editCategory: { ...createRequestTypes('CATEGORY_EDIT_CATEGORY') },
  deleteCategory: { ...createRequestTypes('CATEGORY_DELETE_CATEGORY') },
  getCategories: { ...createRequestTypes('CATEGORY_GET_CATEGORIES') },
  getCategoriesByParentId: {
    ...createRequestTypes('CATEGORY_GET_CATEGORIES_BY_PARENT_ID')
  },
  getCategory: { ...createRequestTypes('CATEGORY_GET_CATEGORY') },
  getCategoryConfig: { ...createRequestTypes('CATEGORY_GET_CATEGORY_CONFIG') },

  CLEAN_MESSAGE: 'CATEGORY_CLEAN_MESSAGE',
  cleanMessage: () => action(categoryAction.CLEAN_MESSAGE, {}),
  CLEAN_DATA: 'CATEGORY_CLEAN_DATA',
  cleanData: () => action(categoryAction.CLEAN_DATA, {}),
  getCategoryConfig: { ...createRequestTypes('CATEGORY_GET_CATEGORY_CONFIG') },

  saga: {
    *watchAll() {
      const saga = categoryAction.saga;
      const items = [
        saga.watchGetCategoriesByFlowId,
        saga.watchUpdateCategoryFlowById,
        saga.watchAddCategory,
        saga.watchEditCategory,
        saga.watchDeleteCategory,
        saga.watchGetCategories,
        saga.watchGetCategoriesByParentId,
        saga.watchGetCategory,
        saga.watchGetCategoryConfig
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

    *watchAddCategory() {
      yield takeEvery(categoryAction.addCategory.REQUEST, addCategory);
    },

    *watchEditCategory() {
      yield takeEvery(categoryAction.editCategory.REQUEST, editCategory);
    },

    *watchDeleteCategory() {
      yield takeEvery(categoryAction.deleteCategory.REQUEST, deleteCategory);
    },

    *watchGetCategoriesByParentId() {
      yield takeEvery(
        categoryAction.getCategoriesByParentId.REQUEST,
        getCategoriesByParentId
      );
    },

    *watchGetCategories() {
      yield takeEvery(categoryAction.getCategories.REQUEST, getCategories);
    },

    *watchGetCategory() {
      yield takeEvery(categoryAction.getCategory.REQUEST, getCategory);
    },

    *watchGetCategoryConfig() {
      yield takeEvery(
        categoryAction.getCategoryConfig.REQUEST,
        getCategoryConfig
      );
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

const addCategory = utilAction.bind(
  categoryAction.addCategory,
  categoryServices.addCategory
);

const editCategory = utilAction.bind(
  categoryAction.editCategory,
  categoryServices.editCategory
);

const deleteCategory = utilAction.bind(
  categoryAction.deleteCategory,
  categoryServices.deleteCategory
);

const getCategoriesByParentId = utilAction.bind(
  categoryAction.getCategoriesByParentId,
  categoryServices.getCategoriesByParentId
);

const getCategories = utilAction.bind(
  categoryAction.getCategories,
  categoryServices.getCategories
);

const getCategory = utilAction.bind(
  categoryAction.getCategory,
  categoryServices.getCategory
);

const getCategoryConfig = utilAction.bind(
  categoryAction.getCategoryConfig,
  categoryServices.getCategoryConfig
);
