import { takeEvery } from 'redux-saga/effects';
import { mediaServices } from 'services';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';

export const singleMediasActions = {
  CLEAN_MESSAGE: 'MEDIA_CLEAN_MESSAGE'
};

export const mediaAction = {
  getMediasByReferTypeIdAndReferId: {
    ...createRequestTypes('MEDIA_GET_MEDIA_BY_REFER_TYPE_ID_AND_REFER_ID')
  },
  uploadImage: { ...createRequestTypes('MEDIA_UPLOAD_IMAGE') },
  clearUploadImage: { type: 'MEDIA_CLEAR_UPLOAD_IMAGE' },
  addMedia: { ...createRequestTypes('MEDIA_ADD_MEDIA') },
  getMediasByReferId: {
    ...createRequestTypes('MEDIA_GET_MEDIA_BY_REFER_ID')
  },

  cleanMessage: () => action(singleMediasActions.CLEAN_MESSAGE, {}),

  SHOW_REPORT: 'MEDIA_SHOW_REPORT',
  showReport: p => action(mediaAction.SHOW_REPORT, { p }),
  deleteImage: { ...createRequestTypes('MEDIA_DELETE_IMAGE') },

  saga: {
    *watchAll() {
      const saga = mediaAction.saga;
      const items = [
        saga.watchAddMedia,
        saga.watchGetMediasByReferId,
        saga.watchGetMediasByReferTypeIdAndReferId,
        saga.watchUploadImage,
        saga.watchDeleteImage
      ];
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
    },
    *watchUploadImage() {
      yield takeEvery(mediaAction.uploadImage.REQUEST, uploadImage);
    },
    *watchGetMediasByReferTypeIdAndReferId() {
      yield takeEvery(
        mediaAction.getMediasByReferTypeIdAndReferId.REQUEST,
        getMediasByReferTypeIdAndReferId
      );
    },
    *watchDeleteImage() {
      yield takeEvery(mediaAction.deleteImage.REQUEST, deleteImage);
    },
  }
};

const addMedia = utilAction.bind(mediaAction.addMedia, mediaServices.addMedia);
const getMediasByReferId = utilAction.bind(
  mediaAction.getMediasByReferId,
  mediaServices.getMediasByReferId
);
const uploadImage = utilAction.bind(
  mediaAction.uploadImage,
  mediaServices.uploadImage
);
const getMediasByReferTypeIdAndReferId = utilAction.bind(
  mediaAction.getMediasByReferTypeIdAndReferId,
  mediaServices.getMediasByReferTypeIdAndReferId
);
const deleteImage = utilAction.bind(
  mediaAction.deleteImage,
  mediaServices.deleteImage
);
