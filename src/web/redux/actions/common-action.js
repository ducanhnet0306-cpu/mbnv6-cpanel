import { commonServices } from 'services';
import { createRequestTypes, utilAction } from './util-action';
import { takeEvery } from 'redux-saga/effects';

export const suggest = {
  filter: { ...createRequestTypes('SUGGEST_FILTER') }
};

export const cdn = {
  uploadAvatar: { ...createRequestTypes('CDN_UPLOAD_AVATAR') }
};

export const commonAction = {
  getJobConfig: {
    ...createRequestTypes('COMMON_GET_JOB_CONFIG')
  },

  saga: {
    *watchAll() {
      const saga = commonAction.saga;
      const items = [saga.watchGetJobConfig];

      yield utilAction.watchAll(items);
    },

    *watchGetJobConfig() {
      yield takeEvery(commonAction.getJobConfig.REQUEST, getJobConfig);
    }
  }
};

const getJobConfig = utilAction.bind(
  commonAction.getJobConfig,
  commonServices.getJobConfig
);
