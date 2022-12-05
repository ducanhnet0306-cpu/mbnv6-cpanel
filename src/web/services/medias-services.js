/* eslint-disable react-hooks/rules-of-hooks */
import { useApi } from './api';

const MEDIA_API_URL = process.env.MBNV6_API_URL + '/media/v1/';

const usePrivateApi = () => useApi(MEDIA_API_URL, true);

export const mediasServices = {
  postMedias: p => usePrivateApi().post('medias', p),
  putRotate: (id, p) => usePrivateApi().put(`medias/${id}/rotate`, p),
  deleteMediaById: id => usePrivateApi().delete(`medias/${id}`),
  deleteMediaByUrl: p => usePrivateApi().delete('medias', p)
};
