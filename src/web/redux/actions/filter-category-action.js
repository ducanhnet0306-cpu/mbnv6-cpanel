import { action, utilAction, createRequestTypes } from './util-action';
import { takeEvery } from 'redux-saga/effects';
import { filterServices } from 'services';

export const filterCategoryAction = {
  CLEAR_GET_FILTER_CATEGORIES_MESSAGE:
    'FILTER_CLEAR_GET_FILTER_CATEGORIES_MESSAGE',
  clearGetFilterCategoriesMessage: () =>
    action(filterCategoryAction.CLEAR_GET_FILTER_CATEGORIES_MESSAGE, {}),
  CLEAR_DELETE_FILTER_CATEGORY_MESSAGE:
    'FILTER_CLEAR_DELETE_FILTER_CATEGORY_MESSAGE',
  clearDeleteFilterCategoryMessage: () =>
    action(filterCategoryAction.CLEAR_DELETE_FILTER_CATEGORY_MESSAGE, {}),
  CLEAR_UPDATE_FILTER_CATEGORY_MESSAGE:
    'FILTER_CLEAR_UPDATE_FILTER_CATEGORY_MESSAGE',
  clearUpdateFilterCategoryMessage: () =>
    action(filterCategoryAction.CLEAR_UPDATE_FILTER_CATEGORY_MESSAGE, {}),
  getFilterCategories: {
    ...createRequestTypes('FILTER_GET_FILTER_CATEGORIES')
  },
  deleteFilterCategory: {
    ...createRequestTypes('FILTER_DELETE_FILTER_CATEGORY')
  },
  updateFilterCategory: {
    ...createRequestTypes('FILTER_UPDATE_FILTER_CATEGORY')
  },

  saga: {
    *watchAll() {
      const saga = filterCategoryAction.saga;
      const items = [
        saga.watchGetFilterCategories,
        saga.watchDeleteFilterCategory,
        saga.watchUpdateFilterCategory
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetFilterCategories() {
      yield takeEvery(
        filterCategoryAction.getFilterCategories.REQUEST,
        getFilterCategories
      );
    },
    *watchDeleteFilterCategory() {
      yield takeEvery(
        filterCategoryAction.deleteFilterCategory.REQUEST,
        deleteFilterCategory
      );
    },
    *watchUpdateFilterCategory() {
      yield takeEvery(
        filterCategoryAction.updateFilterCategory.REQUEST,
        updateFilterCategory
      );
    }
  }
};

const getFilterCategories = utilAction.bind(
  filterCategoryAction.getFilterCategories,
  filterServices.getFilterCategories
);
const deleteFilterCategory = utilAction.bind(
  filterCategoryAction.deleteFilterCategory,
  filterServices.deleteFilterCategory
);
const updateFilterCategory = utilAction.bind(
  filterCategoryAction.updateFilterCategory,
  filterServices.updateFilterCategory
);
