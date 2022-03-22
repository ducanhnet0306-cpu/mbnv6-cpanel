import 'isomorphic-unfetch';
import es6promise from 'es6-promise';
import { all, call, put, take } from 'redux-saga/effects';
import { api, userServices } from 'services';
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
  agentAction,
  seoTemplateAction,
  streetAction,
  projectAction,
  mediaAction,
  paymentsStaffAction,
  bannerAction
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

function* watchLogout() {
  while (true) {
    yield take(userAction.logout.REQUEST);
    yield call(logout);
    api.removeCache('token');
  }
}

function* watchLoginFlow() {
  while (true) {
    const { phone, password, captcha } = yield take(userAction.login.REQUEST);
    const token = yield call(authorize, phone, password, captcha);

    if (token) {
      api.addCache('token', token);
      yield call(getCompactCpanels);
      yield take(userAction.logout.REQUEST);
      yield call(logout);
      api.removeCache('token');
    }
  }
}

function* rootSaga() {
  yield all([
    call(watchLoginFlow),
    call(watchLogout),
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
    call(bannerAction.saga.watchAll)
  ]);
}

export default rootSaga;
