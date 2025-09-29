import { storage } from 'services/storage';
import { MSG_TYPES } from './const';
import { toast } from 'react-toastify';

export async function downloadLink(
  url,
  filename = 'report',
  methodPost = false,
  body = undefined
) {
  const token = storage.getCache('token');
  let headers = new Headers();
  headers.append('Authorization', `Bearer ${token}`);
  let response = null;
  if (methodPost) {
    headers.append('Content-Type', 'application/json');
    response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });
  } else {
    response = await fetch(url, { headers });
  }

  if (response?.status !== 200) {
    toast('Có lỗi xảy ra, vui lòng thử lại sau.', { type: MSG_TYPES.ERROR });
    return;
  }
  const blob = await response.blob();
  let anchor = document.createElement('a');
  const blobUrl = window.URL.createObjectURL(blob);
  anchor.href = blobUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  window.URL.revokeObjectURL(blobUrl);
  anchor.remove();
}
