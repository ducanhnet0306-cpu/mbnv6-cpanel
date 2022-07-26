import { takeEvery } from 'redux-saga/effects';
import { filterRangeServices } from 'services';
import { action, createRequestTypes, utilAction } from './util-action';

export const filterRangeAction = {
  CLEAR_ALL_MESSAGE: 'FILTER_RANGES_CLEAR_ALL_MESSAGE',
  clearAllMessage: () => action(filterRangeAction.CLEAR_ALL_MESSAGE, {}),
  getFilterRangesByFilterId: {
    ...createRequestTypes('FILTER_RANGES_GET_BY_FILTER_ID')
  },
  getFilterRangeById: { ...createRequestTypes('FILTER_RANGES_GET_BY_ID') },
  createFilterRange: { ...createRequestTypes('FILTER_RANGES_CREATE') },
  updateFilterRange: { ...createRequestTypes('FILTER_RANGES_UPDATE') },
  deleteFilterRange: { ...createRequestTypes('FILTER_RANGES_DELETE') },

  saga: {
    *watchAll() {
      const saga = filterRangeAction.saga;
      const items = [
        saga.watchGetFilterRangesByFilterId,
        saga.watchGetFilterRangesById,
        saga.watchCreateFilterRange,
        saga.watchUpdateFilterRange,
        saga.watchDeleteFilterRange
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetFilterRangesByFilterId() {
      yield takeEvery(
        filterRangeAction.getFilterRangesByFilterId.REQUEST,
        getFilterRangesByFilterId
      );
    },
    *watchGetFilterRangesById() {
      yield takeEvery(
        filterRangeAction.getFilterRangeById.REQUEST,
        getFilterRangeById
      );
    },
    *watchCreateFilterRange() {
      yield takeEvery(
        filterRangeAction.createFilterRange.REQUEST,
        createFilerRange
      );
    },
    *watchUpdateFilterRange() {
      yield takeEvery(
        filterRangeAction.updateFilterRange.REQUEST,
        updateFilterRange
      );
    },
    *watchDeleteFilterRange() {
      yield takeEvery(
        filterRangeAction.deleteFilterRange.REQUEST,
        deleteFilterRange
      );
    }
  }
};

const getFilterRangesByFilterId = utilAction.bind(
  filterRangeAction.getFilterRangesByFilterId,
  filterRangeServices.getFilterRangesByFilterId
);

const getFilterRangeById = utilAction.bind(
  filterRangeAction.getFilterRangeById,
  filterRangeServices.getFilterRangeById
);
const createFilerRange = utilAction.bind(
  filterRangeAction.createFilterRange,
  filterRangeServices.createFilerRange
);

const updateFilterRange = utilAction.bind(
  filterRangeAction.updateFilterRange,
  filterRangeServices.updateFilterRange
);

const deleteFilterRange = utilAction.bind(
  filterRangeAction.deleteFilterRange,
  filterRangeServices.deleteFilterRange
);
