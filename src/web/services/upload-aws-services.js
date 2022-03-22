import { getUploadAWSSuffix } from 'utils';
import { useApi } from './api';
const PUBLIC_API_URL = process.env.CDN_URL;

const usePrivateApi = () => useApi(PUBLIC_API_URL, true);

export const uploadAWSServices = {
  uploadImg: (data, refer_type_id) => {
    const uploadSuffix = getUploadAWSSuffix(refer_type_id);
    return usePrivateApi().upload(uploadSuffix, data);
  }
};
