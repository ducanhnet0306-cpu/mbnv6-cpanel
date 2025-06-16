const API_ROOT = process.env.API_ROOT || '';
const CDN_URL = process.env.CDN_UPLOAD_URL || '';

export const cdnUrlUpload = (folder = 'images') =>
  API_ROOT.includes('sandbox') ? `${CDN_URL}/${folder}?dev=1` : CDN_URL;
