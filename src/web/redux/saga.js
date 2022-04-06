import 'isomorphic-unfetch';
import es6promise from 'es6-promise';
import { all, call } from 'redux-saga/effects';
import { userServices } from 'services';
import {
  cityAction,
  functionAction,
  otpAction,
  roleFunctionAction,
  roleAction,
  transAction,
  userAction,
  userRoleAction,
  wardAction,
  classifiedAction,
  invoiceAction,
  walletAction,
  depositAction,
  postingFlowAction,
  postingFlowFieldAction,
  categoryAction,
  postingfieldAction,
  postingAction,
  paygateTransAction,
  paygateAction,
  paymentsStaffAction,
  agentAction,
  seoTemplateAction,
  streetAction,
  projectAction,
  mediaAction,
  bannerAction,
  filterCategoryAction,
  userCpanelAction,
  userSettingAction,
  brandAction,
  serviceAction,
  couponAction,
  filterAction
} from './actions';

es6promise.polyfill();

export const isBrowser = typeof window !== 'undefined';

function* fetchEntity(act, apiFn, p) {
  const { response, success } = yield call(apiFn, p);

  if (success) {
    yield put(act.success(p, response));

    return response;
  } else {
    yield put(act.failure(p, response));

    return null;
  }
}

export const login = fetchEntity.bind(
  null,
  userAction.login,
  userServices.login
);

export const getCompactCpanels = fetchEntity.bind(
  null,
  userAction.compactCpanels,
  userServices.compactCpanels
);

const getSelf = fetchEntity.bind(null, userAction.self, userServices.self);

export const getUserById = fetchEntity.bind(
  null,
  userAction.getById,
  userServices.getById
);

function* authorize(phone, password, captcha) {
  try {
    const resp = yield call(login, { phone, password, captcha });
    yield put(userAction.login.success(resp));

    return resp.access_token;
  } catch (error) {
    yield put(userAction.login.failure(p, error));
  }
}

function* logout() {
  try {
    yield put(userAction.logout.success());

    return resp.access_token;
  } catch (error) {
    yield put(userAction.logout.failure(null, error));
  }
}

function* watchLoginFlow() {
  while (true) {
    const { phone, password, captcha } = yield take(userAction.login.REQUEST);
    const token = yield call(authorize, phone, password, captcha);

    if (token) {
      api.addCache('token', token);
      yield call(getSelf);
      yield call(getCompactCpanels);
      yield take(userAction.logout.REQUEST);
      yield call(logout);
      api.removeCache('token');
    }
  }
}

function* rootSaga() {
  yield all([
    call(cityAction.saga.watchAll),
    call(depositAction.saga.watchAll),
    call(functionAction.saga.watchAll),
    call(otpAction.saga.watchAll),
    call(roleFunctionAction.saga.watchAll),
    call(roleAction.saga.watchAll),
    call(transAction.saga.watchAll),
    call(userAction.saga.watchAll),
    call(userRoleAction.saga.watchAll),
    call(wardAction.saga.watchAll),
    call(classifiedAction.saga.watchAll),
    call(invoiceAction.saga.watchAll),
    call(walletAction.saga.watchAll),
    call(postingFlowAction.saga.watchAll),
    call(postingFlowFieldAction.saga.watchAll),
    call(categoryAction.saga.watchAll),
    call(postingfieldAction.saga.watchAll),
    call(postingAction.saga.watchAll),
    call(paygateTransAction.saga.watchAll),
    call(paygateAction.saga.watchAll),
    call(agentAction.saga.watchAll),
    call(seoTemplateAction.saga.watchAll),
    call(streetAction.saga.watchAll),
    call(projectAction.saga.watchAll),
    call(mediaAction.saga.watchAll),
    call(paymentsStaffAction.saga.watchAll),
    call(filterCategoryAction.saga.watchAll),
    call(bannerAction.saga.watchAll),
    call(userCpanelAction.saga.watchAll),
    call(userSettingAction.saga.watchAll),
    call(brandAction.saga.watchAll),
    call(serviceAction.saga.watchAll),
    call(couponAction.saga.watchAll),
    call(filterAction.saga.watchAll)
  ]);
}

export default rootSaga;
