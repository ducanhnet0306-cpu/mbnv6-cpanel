import { getUploadAWSSuffix } from 'utils';
import { useApi } from './api';
const CDN_UPLOAD_URL = process.env.CDN_UPLOAD_URL;

const usePrivateApi = () => useApi(CDN_UPLOAD_URL, true);

export const uploadAWSServices = {
  uploadImg: (data, refer_type_id) => {
    const uploadSuffix = getUploadAWSSuffix(refer_type_id);
    return usePrivateApi().upload(uploadSuffix, data);
  }
};
