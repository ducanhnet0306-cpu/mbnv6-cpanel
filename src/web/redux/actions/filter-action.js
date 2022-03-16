import { takeEvery } from 'redux-saga/effects';
import { filterServices } from 'services/filter-services';
import { action, utilAction, createRequestTypes } from './util-action';

export const filterAction = {
  getFilters: { ...createRequestTypes('FILTERS_GET_FILTERS') },
  getFilter: { ...createRequestTypes('FILTERS_GET_FILTER') },
  addFilter: { ...createRequestTypes('FILTERS_ADD_FILTER') },
  updateFilter: { ...createRequestTypes('FILTERS_UPDATE_FILTER') },
  deleteFilter: { ...createRequestTypes('FILTERS_DELETE_FILTER') },
  FILTERS_CLEAN_DATA: 'FILTERS_CLEAN_DATA',
  cleanData: () => action(filterAction.FILTERS_CLEAN_DATA, {}),
  FILTERS_CLEAN_MESSAGE: 'FILTERS_CLEAN_MESSAGE',
  cleanMessage: () => action(filterAction.FILTERS_CLEAN_MESSAGE, {}),
  saga: {
    *watchAll() {
      const saga = filterAction.saga;
      const items = [
        saga.watchGetFilters,
        saga.watchGetFilter,
        saga.watchAddFilter,
        saga.watchUpdateFilter,
        saga.watchDeleteFilter
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetFilters() {
      yield takeEvery(filterAction.getFilters.REQUEST, getFilters);
    },

    *watchGetFilter() {
      yield takeEvery(filterAction.getFilter.REQUEST, getFilter);
    },

    *watchAddFilter() {
      yield takeEvery(filterAction.addFilter.REQUEST, addFilter);
    },

    *watchUpdateFilter() {
      yield takeEvery(filterAction.updateFilter.REQUEST, updateFilter);
    },

    *watchDeleteFilter() {
      yield takeEvery(filterAction.deleteFilter.REQUEST, deleteFilter);
    }
  }
};

const getFilters = utilAction.bind(
  filterAction.getFilters,
  filterServices.getFilters
);

const getFilter = utilAction.bind(
  filterAction.getFilter,
  filterServices.getFilter
);

const addFilter = utilAction.bind(
  filterAction.addFilter,
  filterServices.addFilter
);

const updateFilter = utilAction.bind(
  filterAction.updateFilter,
  filterServices.updateFilter
);

const deleteFilter = utilAction.bind(
  filterAction.deleteFilter,
  filterServices.deleteFilter
);
