import { useApi } from './api';
import { stringify } from 'query-string';
import { getUploadAWSSuffix, REFER_TYPES } from 'utils';

const MEDIA_API_URL = process.env.MBNV6_API_URL + '/media/v1/';
const usePrivateApi = () => useApi(MEDIA_API_URL, true);

const CDN_UPLOAD_URL = process.env.CDN_UPLOAD_URL;
const useUploadPrivateApi = () => useApi(CDN_UPLOAD_URL, true);
const useUploadPublicApi = () => useApi(CDN_UPLOAD_URL, false);

export { REFER_TYPES as ReferTypeConst };

export const hardcodeReferType = Object.keys(REFER_TYPES).reduce(
  (prev, cur) => ({
    ...prev,
    [REFER_TYPES[cur]]: {
      uri: getUploadAWSSuffix(REFER_TYPES[cur]),
      thumb: 'thumb-list/'
    }
  }),
  {}
);

export const mediaServices = {
  addMedia: p => usePrivateApi().post(`medias`, p),
  getMediasByReferId: p => {
    return usePrivateApi().get(`medias/${p.referId}/refer`);
  },
  getMediasByReferTypeIdAndReferId: p => {
    return usePrivateApi().get(`medias/${p.refer_id}/refer?${stringify(p)}`);
  },
  uploadImage: p => {
    const formData = new FormData();
    formData.append('file', p.file);
    return useUploadPrivateApi().upload(
      hardcodeReferType[p.refer_type_id].uri,
      formData
    );
  },
  deleteImage: p => usePrivateApi().delete(`medias/${p.id}`)
};
