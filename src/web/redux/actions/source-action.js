import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { sourceServices } from 'services';

export const sourceAction = {
  getAllSources: { ...createRequestTypes('SOURCE_GET_ALL_SOURCES') },

  saga: {
    *watchAll() {
      const saga = sourceAction.saga;
      const items = [saga.watchGetAllSources];

      yield utilAction.watchAll(items);
    },

    *watchGetAllSources() {
      yield takeEvery(sourceAction.getAllSources.REQUEST, getAllSources);
    }
  }
};

const getAllSources = utilAction.bind(
  sourceAction.getAllSources,
  sourceServices.getAllSources
);
