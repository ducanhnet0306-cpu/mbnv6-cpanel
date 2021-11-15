import { createRequestTypes } from './util-action';

export const userAction = {
  login: { ...createRequestTypes('USER_LOGIN') },
  logout: { ...createRequestTypes('USER_LOGOUT') },
  SHOW_LOGIN: 'USER_SHOW_LOGIN',
  showLogin: p => action(user.SHOW_LOGIN, { p, response: p }),
  NOTIFICATION: 'USER_NOTIFICATION',
  notification: (p, response) => action(user.NOTIFICATION, { p, response }),
  self: { ...createRequestTypes('USER_SELF') },
  savedFavorite: { ...createRequestTypes('USER_SAVED_FAVORITE') },
  removeFavorite: { ...createRequestTypes('USER_REMOVE_FAVORITE') },
  inboxes: {
    latest: { ...createRequestTypes('USER_INBOXES_LATEST') },
    markAsRead: { ...createRequestTypes('USER_INBOXES_MARK_AS_READ') },
    delete: { ...createRequestTypes('USER_INBOXES_DELETE') },
    deleteAll: { ...createRequestTypes('USER_INBOXES_DELETE_ALL') }
  },
  getSetting: { ...createRequestTypes('USER_GET_SETTING') },
  updateSetting: { ...createRequestTypes('USER_UPDATE_SETTING') },

  getById: { ...createRequestTypes('USER_GET_BY_ID') },
  compactCpanels: { ...createRequestTypes('USER_COMPACT_CPANELS') }
};
