import { storage } from 'services/storage';

export async function downloadLink(url, filename="report") {
    const token = storage.getCache('token');
    let headers = new Headers();
    headers.append('Authorization', `Bearer ${token}`);
  
    const response = await fetch(url, { headers });
    const blob = await response.blob();
    let anchor = document.createElement('a');
    const blobUrl = window.URL.createObjectURL(blob);
    anchor.href = blobUrl
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    window.URL.revokeObjectURL(blobUrl);
    anchor.remove();
  }
  