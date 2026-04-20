import { combineReducers } from 'redux';
import cityReducer from './city-reducer';
import classifiedReducer from './classified-reducer';
import depositReducer from './deposit-reducer';
import functionReducer from './function-reducer';
import inboxesReducer from './inbox-reducer';
import otpReducer from './otp-reducer';
import roleReducer from './role-reducer';
import roleFunctionReducer from './role-function-reducer';
import transReducer from './trans-reducer';
import streetReducer from './street-reducer';
import userReducer from './user-reducer';
import userRoleReducer from './user-role-reducer';
import wardReducer from './ward-reducer';
import invoiceReducer from './invoice-reducer';
import walletReducer from './wallet-reducer';
import postingFlowReducer from './posting-flow-reducer';
import postingFlowFieldReducer from './posting-flow-field-reducer';
import categoryReducer from './category-reducer';
import postingfieldReducer from './postingfield-reducer';
import postingReducer from './posting-reducer';
import paygateTransReducer from './paygate-trans-reducer';
import paygateReducer from './paygate-reducer';
import agentReducer from './agent-reducer';
import seoTemplateReducer from './seo-template-reducer';
import projectReducer from './project-reducer';
import mediaReducer from './media-reducer';
import menuReducer from './menu-reducer';
import paymentsStaffReducer from './payments-staff-reducer';
import bannerReducer from './banner-reducers';
import filterCategoryReducer from './filter-category-reducer';
import userCpanelReducer from './user-cpanel-reducer';
import userSettingReducer from './user-setting-reducer';
import brandReducer from './brand-reducer';
import serviceReducer from './service-reducer';
import couponReducer from './coupon-reducer';
import filterReducer from './filter-reducer';
import rewardReducer from './reward-reducer';
import newsReducer from './news-reducer';
import seoReducer from './seo-reducer';
import rewardRuleReducer from './reward-rule-reducer';
import wordBlackListReducer from './word-black-list-reducer';
import messageTypeReducer from './message-type-reducer';
import messageReducer from './message-reducer';
import paygateTransferReducer from './paygate-transfer-reducer';
import walletPaygateReducer from './wallet-paygate-reducer';
import sourceReducer from './source-reducer';
import seoTypeReducer from './seo-type-reducer';
import linkReducer from './link-reducer';
import classifiedScheduleReducer from './classified-schedule-reducer';
import filterRangeReducer from './filter-range-reducer';
import { servicePriceReducer } from './service-price-reducer';
import templateReducer from './template-reducer';
import classifiedBlogReducer from './classified-blog-reducer';
import cacheReducer from './cache-reducer';
import seoTagReducer from './seo-tag-reducer';
import moitStatsReducer from './moit-stats-reducer';
import reportRevenueReducer from './report-revenue-reducer';
import promotionReducer from './promotion-reducer';
import promotionStatisticReducer from './promotion-statistic-reducer';
import approveStreetStatisticReducer from './approve-street-statistic-reducer';
import classifiedStatisticReducer from './classified-statistic-reducer';
import cacheCDNReducer from './cache-cdn-reducer';
import serviceOffersReducer from './service-offers-reducer';
import seoFAQReducer from './seo-faq-reducer';
import statTypeReducer from './stat-type-reducer';
import leadsReducer from './leads-reducer';
import crmRoleReducer from './crm-role-reducer';
import userTaskReducer from './user-task-reducer';
import taskTypeStatusReducer from './task-type-status-reducer';
import statStaffsReducer from './stat-staffs-reducer';
import locationReducer from './location-reducer';
import syscodeReducer from './syscode-reducer';
import locationManageReducer from './location-manage-reducers';
import leadStatisticsReducer from './lead-statistics-reducer';
import userTaskStatisticsReducer from './user-task-statistics-reducer';
import cdrsReducer from './cdrs-reducer';
import cdrStatisticsReducer from './cdr-statistics-reducers';
import userBusinessReducer from './user-business-reducer';
import paygateBankReducer from './paygate-bank-reducer';
import menuRoleReducer from './menu-role-reducer';
import messageGroupReducer from './message-group-reducer';
import loyaltySettingReducer from './loyalty-setting-reducer';
import loyaltyReviewReducer from './loyalty-review-reducer';
import loyaltyRedeemReducer from './loyalty-redeem-reducer';
import jobseekerReducer from './jobseeker-reducer';
import jobseekerReviewReducer from './jobseeker-review-reducer';
import loyaltyStatisticReducer from './loyalty-statistic-reducer';
import saleTaskStatisticsReducer from './sale-task-statistics-reducer';
import reportPaymentReducer from './report-payment-reducer';
import commonReducer from './common-reducer';
import taxInvoiceReducer from './tax-invoices-reducer';
import userSegmentsReducer from './user-segments-reducer';

const rootReducer = combineReducers({
  city: cityReducer,
  classified: classifiedReducer,
  deposit: depositReducer,
  func: functionReducer,
  inbox: inboxesReducer,
  otp: otpReducer,
  roleFunction: roleFunctionReducer,
  role: roleReducer,
  trans: transReducer,
  user: userReducer,
  userRole: userRoleReducer,
  ward: wardReducer,
  invoice: invoiceReducer,
  wallet: walletReducer,
  postingFlow: postingFlowReducer,
  postingFlowField: postingFlowFieldReducer,
  category: categoryReducer,
  postingfield: postingfieldReducer,
  posting: postingReducer,
  paygateTran: paygateTransReducer,
  paygate: paygateReducer,
  agent: agentReducer,
  seoTemplate: seoTemplateReducer,
  street: streetReducer,
  project: projectReducer,
  media: mediaReducer,
  menu: menuReducer,
  paymentsStaff: paymentsStaffReducer,
  filterCategory: filterCategoryReducer,
  banner: bannerReducer,
  userCpanel: userCpanelReducer,
  userSetting: userSettingReducer,
  brand: brandReducer,
  service: serviceReducer,
  coupon: couponReducer,
  filter: filterReducer,
  reward: rewardReducer,
  news: newsReducer,
  rewardRule: rewardRuleReducer,
  seo: seoReducer,
  wordBlackList: wordBlackListReducer,
  messageType: messageTypeReducer,
  message: messageReducer,
  paygateTransfer: paygateTransferReducer,
  walletPaygate: walletPaygateReducer,
  source: sourceReducer,
  seoType: seoTypeReducer,
  link: linkReducer,
  classifiedSchedule: classifiedScheduleReducer,
  filterRange: filterRangeReducer,
  servicePrice: servicePriceReducer,
  template: templateReducer,
  classifiedBlog: classifiedBlogReducer,
  cache: cacheReducer,
  seoTag: seoTagReducer,
  moitStats: moitStatsReducer,
  reportRevenue: reportRevenueReducer,
  promotion: promotionReducer,
  promotionStatistic: promotionStatisticReducer,
  approveStreetStatistic: approveStreetStatisticReducer,
  classifiedStatistic: classifiedStatisticReducer,
  cacheCDN: cacheCDNReducer,
  serviceOffers: serviceOffersReducer,
  seoFAQ: seoFAQReducer,
  statType: statTypeReducer,
  lead: leadsReducer,
  crmRole: crmRoleReducer,
  userTask: userTaskReducer,
  taskTypeStatus: taskTypeStatusReducer,
  statStaffs: statStaffsReducer,
  location: locationReducer,
  syscode: syscodeReducer,
  locationManage: locationManageReducer,
  leadStatistics: leadStatisticsReducer,
  userTaskStatistics: userTaskStatisticsReducer,
  cdrs: cdrsReducer,
  cdrStatistics: cdrStatisticsReducer,
  userBusiness: userBusinessReducer,
  paygateBanks: paygateBankReducer,
  menuRole: menuRoleReducer,
  messageGroup: messageGroupReducer,
  loyaltySetting: loyaltySettingReducer,
  loyaltyReview: loyaltyReviewReducer,
  loyaltyRedeem: loyaltyRedeemReducer,
  jobseeker: jobseekerReducer,
  jobseekerReview: jobseekerReviewReducer,
  loyaltyStatistic: loyaltyStatisticReducer,
  saleTaskStatistics: saleTaskStatisticsReducer,
  reportPayment: reportPaymentReducer,
  common: commonReducer,
  taxInvoice: taxInvoiceReducer,
  userSegments: userSegmentsReducer
});

export default rootReducer;
