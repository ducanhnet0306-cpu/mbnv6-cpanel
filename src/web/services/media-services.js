import { useApi } from './api';
import { stringify } from 'query-string';

const MEDIA_API_URL = process.env.MBNV6_API_URL + '/media/v1/';
const usePrivateApi = () => useApi(MEDIA_API_URL, true);

const UPLOAD_API_URL = process.env.CDN_URL;
const useUploadPrivateApi = () => useApi(UPLOAD_API_URL, true);

export const ReferTypeConst = {
  NEWS: 11
};

export const hardcodeReferType = {
  [ReferTypeConst.NEWS]: { uri: 'news', thumb: 'thumb-list/' }
};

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
