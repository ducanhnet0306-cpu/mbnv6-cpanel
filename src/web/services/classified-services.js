import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL_DataMock =
  process.env.DataMock + '/v1/cpanel/classifieds/';
const usePrivateApi2 = () => useApi(LISTING_API_URL_DataMock, true);
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const JOB_API_URL = process.env.MBNV6_API_URL + '/job/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const useJobPrivateApi = () => useApi(JOB_API_URL, true);

export const classifiedServices = {
  getClassifiedNotExpired: p =>
    usePrivateApi().get(`cpanel/classifieds/statistic-by-user?${stringify(p)}`),
  transfer: p => usePrivateApi().post('cpanel/classifieds/transfer', p),
  // classified.
  getClassifiedExpiresByUserId: p =>
    usePrivateApi().get(`cpanel/classifieds/expires-by-user?${stringify(p)}`),

  restoreClassified: p => usePrivateApi().post(`cpanel/classifieds/restore`, p),
  getClassifieds: p =>
    usePrivateApi().get(`cpanel/classifieds?${stringify(p)}`),
  getClassifiedApproval: () => usePrivateApi2().get(`classifieds`),
  // classified.
  undoClassifieds: p => usePrivateApi().put(`classifieds/${p.id}/undelete`, p),
  getClassifiedsWaitForReview: p =>
    usePrivateApi().get(`cpanel/classifieds/wait-for-review?${stringify(p)}`),
  getClassifiedErrors: () => usePrivateApi().get('common/classified-errors'),
  getReview: p => usePrivateApi().get(`cpanel/classifieds/${p.id}/review`),
  review: p => usePrivateApi().put(`cpanel/classifieds/${p.id}/review`, p),
  getNext: p =>
    usePrivateApi().get(
      `cpanel/classifieds/review-next${
        p?.category_id ? `?${stringify(p)}` : ''
      }`
    ),
  updateUpSchedule: p =>
    usePrivateApi().put(`classifieds/${p.id}/up-schedule`, p),
  getServiceHistory: p =>
    usePrivateApi().get(`classifieds/${p.id}/service-history?${stringify(p)}`),

  queueUpdateClassifiedService: p =>
    usePrivateApi().post(`classifieds/queue-service`, p),
  getLatestClassifieds: p =>
    usePrivateApi().get(
      `cpanel/classifieds/latest-classifieds?${stringify(p)}`
    ),
  getUpHistories: p => usePrivateApi().get(`classifieds/${p.id}/up-history`),
  getClassifiedsRecruitmentNews: p =>
    usePrivateApi().get(
      `cpanel/classifieds/wait-for-review-job?${stringify(p)}`
    ),

  getClassifiedItems: p =>
    usePrivateApi().get(`cpanel/classifieds/classified-items?${stringify(p)}`),
  getClassifiedTotal: p =>
    usePrivateApi().get(`cpanel/classifieds/classified-total?${stringify(p)}`),

  addClassifiedsLivestream: p =>
    useJobPrivateApi().post(`classifieds/livestream/add`, p)
};
