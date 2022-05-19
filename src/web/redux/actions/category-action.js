import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { categoryServices } from 'services';
import { useLayoutEffect } from 'react';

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

  addCategoryCms: { ...createRequestTypes('CATEGORY_ADD_CATEGORY_CMS') },
  editCategoryCms: { ...createRequestTypes('CATEGORY_EDIT_CATEGORY_CMS') },
  deleteCategoryCms: { ...createRequestTypes('CATEGORY_DELETE_CATEGORY_CMS') },
  getCategoriesCmsByParentId: {
    ...createRequestTypes('CATEGORY_GET_CATEGORIES_CMS_BY_PARENT_ID')
  },
  getCategoryCms: { ...createRequestTypes('CATEGORY_GET_CATEGORY_CMS') },
  getCategoryCmsConfig: {
    ...createRequestTypes('CATEGORY_GET_CATEGORY_CMS_CONFIG')
  },
  setDisplayCategoryCms: {
    ...createRequestTypes('CATEGORY_SET_DISPLAY_CATEGORY_CMS')
  },

  CLEAN_MESSAGE: 'CATEGORY_CLEAN_MESSAGE',
  cleanMessage: () => action(categoryAction.CLEAN_MESSAGE, {}),
  CLEAN_DATA: 'CATEGORY_CLEAN_DATA',
  cleanData: () => action(categoryAction.CLEAN_DATA, {}),
  getCategoryConfig: { ...createRequestTypes('CATEGORY_GET_CATEGORY_CONFIG') },

  getCategoryBrands: { ...createRequestTypes('CATEGORY_GET_CATEGORY_BRANDS') },

  deleteCategoryBrand: {
    ...createRequestTypes('CATEGORY_DELETE_CATEGORY_BRANDS')
  },
  addCategoryBrand: {
    ...createRequestTypes('CATEGORY_ADD_CATEGORY_BRANDS')
  },

  loadCategoryBrands: {
    ...createRequestTypes('LOAD_CATEGORY_BRANDS')
  },

  CLEAR_ALL_GET_CATEGORY_BRANDS:
    'CATEGORY_BRANDS_CLEAR_ALL_GET_CATEGORY_BRANDS',
  clearAllGetCategoryBrands: () =>
    action(categoryAction.CLEAR_ALL_GET_CATEGORY_BRANDS),

  CLEAR_ALL_MODIFY_CATEGORY_BRAND:
    'CATEGORY_BRAND_CLEAR_ALL_MODIFY_CATEGORY_BRAND',
  clearAllModifyCategoryBrand: () =>
    action(categoryAction.CLEAR_ALL_MODIFY_CATEGORY_BRAND),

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
        saga.watchAddCategoryCms,
        saga.watchEditCategoryCms,
        saga.watchDeleteCategoryCms,
        saga.watchGetCategoriesCmsByParentId,
        saga.watchGetCategoryCms,
        saga.watchGetCategoryCmsConfig,
        saga.watchSetDisplayCategoryCms,
        saga.watchGetCategoryConfig,
        saga.watchGetCategoryBrands,
        saga.watchDeleteCategoryBrands,
        saga.watchAddCategoryBrand,
        saga.watchLoadCategoryBrand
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
    },

    *watchAddCategoryCms() {
      yield takeEvery(categoryAction.addCategoryCms.REQUEST, addCategoryCms);
    },

    *watchEditCategoryCms() {
      yield takeEvery(categoryAction.editCategoryCms.REQUEST, editCategoryCms);
    },

    *watchDeleteCategoryCms() {
      yield takeEvery(
        categoryAction.deleteCategoryCms.REQUEST,
        deleteCategoryCms
      );
    },

    *watchGetCategoriesCmsByParentId() {
      yield takeEvery(
        categoryAction.getCategoriesCmsByParentId.REQUEST,
        getCategoriesCmsByParentId
      );
    },

    *watchGetCategoryCms() {
      yield takeEvery(categoryAction.getCategoryCms.REQUEST, getCategoryCms);
    },

    *watchGetCategoryCmsConfig() {
      yield takeEvery(
        categoryAction.getCategoryCmsConfig.REQUEST,
        getCategoryCmsConfig
      );
    },

    *watchSetDisplayCategoryCms() {
      yield takeEvery(
        categoryAction.setDisplayCategoryCms.REQUEST,
        setDisplayCategoryCms
      );
    },

    *watchGetCategoryBrands() {
      yield takeEvery(
        categoryAction.getCategoryBrands.REQUEST,
        getCategoryBrands
      );
    },

    *watchDeleteCategoryBrands() {
      yield takeEvery(
        categoryAction.deleteCategoryBrand.REQUEST,
        deleteCategoryBrand
      );
    },

    *watchAddCategoryBrand() {
      yield takeEvery(
        categoryAction.addCategoryBrand.REQUEST,
        addCategoryBrand
      );
    },

    *watchLoadCategoryBrand() {
      yield takeEvery(
        categoryAction.loadCategoryBrands.REQUEST,
        loadCategoryBrands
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

const addCategoryCms = utilAction.bind(
  categoryAction.addCategoryCms,
  categoryServices.addCategoryCms
);

const editCategoryCms = utilAction.bind(
  categoryAction.editCategoryCms,
  categoryServices.editCategoryCms
);

const deleteCategoryCms = utilAction.bind(
  categoryAction.deleteCategoryCms,
  categoryServices.deleteCategoryCms
);

const getCategoriesCmsByParentId = utilAction.bind(
  categoryAction.getCategoriesCmsByParentId,
  categoryServices.getCategoriesCmsByParentId
);

const getCategoryCms = utilAction.bind(
  categoryAction.getCategoryCms,
  categoryServices.getCategoryCms
);

const getCategoryCmsConfig = utilAction.bind(
  categoryAction.getCategoryCmsConfig,
  categoryServices.getCategoryCmsConfig
);

const setDisplayCategoryCms = utilAction.bind(
  categoryAction.setDisplayCategoryCms,
  categoryServices.setDisplayCategoryCms
);

const getCategoryBrands = utilAction.bind(
  categoryAction.getCategoryBrands,
  categoryServices.getCategoryBrands
);

const deleteCategoryBrand = utilAction.bind(
  categoryAction.deleteCategoryBrand,
  categoryServices.deleteCategoryBrand
);

const addCategoryBrand = utilAction.bind(
  categoryAction.addCategoryBrand,
  categoryServices.addCategoryBrand
);

const loadCategoryBrands = utilAction.bind(
  categoryAction.loadCategoryBrands,
  categoryServices.loadCategoryBrands
);
