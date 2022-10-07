import { createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';
import { linkServices } from 'services';
import { action } from './util-action';

export const linkAction = {
  addLink: { ...createRequestTypes('LINK_ADD_LINK') },
  editLink: { ...createRequestTypes('LINK_EDIT_LINK') },
  deleteLink: { ...createRequestTypes('LINK_DELETE_LINK') },
  getLinkById: { ...createRequestTypes('LINK_GET_LINK_BY_ID') },
  getLinksByParentId: {
    ...createRequestTypes('LINK_GET_LINKS_BY_PARENT_ID')
  },
  getLinkTypes: { ...createRequestTypes('LINK_GET_LINK_TYPES') },
  setDisplayLink: {
    ...createRequestTypes('LINK_SET_DISPLAY_LINK')
  },
  loadLinkCache: { ...createRequestTypes('LINK_LOAD_LINK_CACHE') },
  LINK_CLEAN_MESSAGES: 'LINK_CLEAN_MESSAGES',
  cleanMessages: () => action(linkAction.LINK_CLEAN_MESSAGES, {}),
  getLinkConfig: { ...createRequestTypes('LINK_GET_LINK_CONFIG') },

  saga: {
    *watchAll() {
      const saga = linkAction.saga;
      const items = [
        saga.watchAddLink,
        saga.watchEditLink,
        saga.watchDeleteLink,
        saga.watchGetLinkById,
        saga.watchGetLinksByParentId,
        saga.watchGetLinkTypes,
        saga.watchSetDisplayLink,
        saga.watchLoadLinkCache,
        saga.watchGetLinkConfig
      ];

      yield utilAction.watchAll(items);
    },

    *watchAddLink() {
      yield takeEvery(linkAction.addLink.REQUEST, addLink);
    },

    *watchEditLink() {
      yield takeEvery(linkAction.editLink.REQUEST, editLink);
    },

    *watchDeleteLink() {
      yield takeEvery(linkAction.deleteLink.REQUEST, deleteLink);
    },

    *watchGetLinkById() {
      yield takeEvery(linkAction.getLinkById.REQUEST, getLinkById);
    },

    *watchGetLinksByParentId() {
      yield takeEvery(
        linkAction.getLinksByParentId.REQUEST,
        getLinksByParentId
      );
    },

    *watchGetLinkTypes() {
      yield takeEvery(linkAction.getLinkTypes.REQUEST, getLinkTypes);
    },

    *watchSetDisplayLink() {
      yield takeEvery(linkAction.setDisplayLink.REQUEST, setDisplayLink);
    },

    *watchLoadLinkCache() {
      yield takeEvery(linkAction.loadLinkCache.REQUEST, loadLinkCache);
    },

    *watchGetLinkConfig() {
      yield takeEvery(linkAction.getLinkConfig.REQUEST, getLinkConfig);
    }
  }
};

const addLink = utilAction.bind(linkAction.addLink, linkServices.addLink);

const editLink = utilAction.bind(linkAction.editLink, linkServices.editLink);

const deleteLink = utilAction.bind(
  linkAction.deleteLink,
  linkServices.deleteLink
);

const getLinkById = utilAction.bind(
  linkAction.getLinkById,
  linkServices.getLinkById
);

const getLinksByParentId = utilAction.bind(
  linkAction.getLinksByParentId,
  linkServices.getLinksByParentId
);

const getLinkTypes = utilAction.bind(
  linkAction.getLinkTypes,
  linkServices.getLinkTypes
);

const setDisplayLink = utilAction.bind(
  linkAction.setDisplayLink,
  linkServices.setDisplayLink
);

const loadLinkCache = utilAction.bind(
  linkAction.loadLinkCache,
  linkServices.loadLinkCache
);

const getLinkConfig = utilAction.bind(
  linkAction.getLinkConfig,
  linkServices.getLinkConfig
);
