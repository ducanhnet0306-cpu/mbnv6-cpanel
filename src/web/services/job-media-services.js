import { cdnUrlUpload } from 'utils/cnd-path';
import { useApi } from './api';

const JOB_API_URL = process.env.MBNV6_API_URL + '/job/v1/';

const usePrivateApi = () => useApi(JOB_API_URL, true);
const useUploadApi = folder => useApi(cdnUrlUpload(folder), false);

export const jobMediaService = {
  deleteById: p =>
    usePrivateApi().delete(`org-medias/${p.id}?user_id=${p.user_id}`),
  deleteByUrl: p => usePrivateApi().delete(`org-medias`, p),
  mediasRequest: p => usePrivateApi().post('medias/request', p),
  uploadAWS: (header, body) =>
    useUploadApi('orgs').uploadOrg('/orgs', header, body),
  addMedia: p => usePrivateApi().post('org-medias', p)
};
