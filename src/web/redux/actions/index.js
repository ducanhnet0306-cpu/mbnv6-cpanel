const REQUEST = 'REQUEST'
const SUCCESS = 'SUCCESS'
const FAILURE = 'FAILURE'

export function createRequestTypes(base) {
  let resp = [REQUEST, SUCCESS, FAILURE].reduce((acc, type) => {
    acc[type] = `${base}_${type}`
    return acc
  }, {})
  return {
    ...resp,
    request: (p) => action(resp.REQUEST, p),
    success: (p, response) => action(resp.SUCCESS, { p, response }),
    failure: (p, error) => action(resp.FAILURE, { p, error })
  }
}

function createActions(act) {
  return {
    request: (p) => action(act.REQUEST, p),
    success: (p, response) => action(act.SUCCESS, { p, response }),
    failure: (p, error) => action(act.FAILURE, { p, error })
  };
}

export function action(type, payload = {}) {
  console.log({type: type, payload: payload});
  return { type, ...payload }
}

export const RESIZE_SCREEN = 'RESIZE_SCREEN';
export const resizeScreen = (width, height) => {
  return {
    type: RESIZE_SCREEN,
    payload: { width, height }
  };
};

export const user = {
  login: { ...createRequestTypes('USER_LOGIN') },
  logout: { ...createRequestTypes('USER_LOGOUT') },
  SHOW_LOGIN: 'USER_SHOW_LOGIN',
  showLogin: (p) => action(user.SHOW_LOGIN, { p, response: p }),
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
  compactCpanels: { ...createRequestTypes('USER_COMPACT_CPANELS') },
}

export const category = {
  majors: { ...createRequestTypes('CATEGORY_MAJORS') },
  getByParent: { ...createRequestTypes('CATEGORY_GET_BY_PARENT') }
}

export const classified = {
  getById: { ...createRequestTypes('CLASSIFIED_GET_BY_ID') },
  getClassifieds: { ...createRequestTypes('CLASSIFIED_GET_CLASSIFIEDS') },
  SHOW_REPORT: 'CLASSIFIED_SHOW_REPORT',
  showReport: (p) => action(classified.SHOW_REPORT, { p })
}

export const suggest = {
  filter: { ...createRequestTypes('SUGGEST_FILTER') }
}

export const cdn = {
  uploadAvatar: { ...createRequestTypes('CDN_UPLOAD_AVATAR') }
}