import { takeEvery } from 'redux-saga/effects';
import { mediaServices } from 'services';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';

export const singleMediasActions = {
  CLEAN_MESSAGE: 'MEDIA_CLEAN_MESSAGE'
};

export const mediaAction = {
  addMedia: { ...createRequestTypes('MEDIA_ADD_MEDIA') },
  getMediasByReferId: {
    ...createRequestTypes('MEDIA_GET_MEDIA_BY_REFER_ID')
  },

  cleanMessage: () => action(singleMediasActions.CLEAN_MESSAGE, {}),

  SHOW_REPORT: 'MEDIA_SHOW_REPORT',
  showReport: p => action(mediaAction.SHOW_REPORT, { p }),

  saga: {
    *watchAll() {
      const saga = mediaAction.saga;
      const items = [saga.watchAddMedia, saga.watchGetMediasByReferId];
      yield utilAction.watchAll(items);
    },

    *watchAddMedia() {
      yield takeEvery(mediaAction.addMedia.REQUEST, addMedia);
    },
    *watchGetMediasByReferId() {
      yield takeEvery(
        mediaAction.getMediasByReferId.REQUEST,
        getMediasByReferId
      );
    }
  }
};

const addMedia = utilAction.bind(mediaAction.addMedia, mediaServices.addMedia);
const getMediasByReferId = utilAction.bind(
  mediaAction.getMediasByReferId,
  mediaServices.getMediasByReferId
);
