import 'isomorphic-unfetch';
import es6promise from 'es6-promise';
import { all, call } from 'redux-saga/effects';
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
  menuAction,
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
    call(menuAction.saga.watchAll),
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
