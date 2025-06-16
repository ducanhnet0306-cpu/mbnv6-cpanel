import { getUploadAWSSuffix } from 'utils';
import { useApi } from './api';
import { cdnUrlUpload } from 'utils/cnd-path';

const usePrivateApi = folder => useApi(cdnUrlUpload(folder) + '/', true);

export const uploadAWSServices = {
  uploadImg: (data, refer_type_id) => {
    const uploadSuffix = getUploadAWSSuffix(refer_type_id);
    return usePrivateApi(uploadSuffix).upload(uploadSuffix, data);
  }
};
