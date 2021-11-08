import cookies from 'js-cookie'
import resource from '../resources/common'

const API_ROOT = process.env.API_ROOT;
const isBrowser = typeof window !== 'undefined'

async function call(url, p, method = 'POST', authorize) {
  const headers = { 'Content-Type': 'application/json' };
  const requestOptions = {
    method: method,
    headers: headers,
    mode: 'cors',
    credentials: 'include',
  };
  if (authorize) {
    const token = getToken()
    if (token) requestOptions.headers['Authorization'] = 'bearer ' + token
  }

  if (method === 'POST') {
    requestOptions.body = JSON.stringify(p)
  }
  try {
    const response = await fetch(url, requestOptions);
    
    // special treatment for 401 and 403
    if (response.status == 401) {
      return ({ response: { message: resource.auth.authorize }, success: false });
    }
    if (response.status == 403) {
      return ({ response: { message: resource.auth.forbidden }, success: false });
    }

    // other non-succes non-400 status will be handled generally
    // as our API won't make these types of response
    if (!response.ok && response.status !== 400 && response.status !== 404) {
      return Promise.reject(response);
    }
    
    const content = await response.text();
    const json = content.length > 0 ? JSON.parse(content) : {};

    return ({ response: json, success: response.ok });
  }
  catch (error) {
    // underlying logic error. Eg: json parse error
    // return Promise.reject(error.message);
    return ({ error: error.message || 'Something bad happened', response: { message: resource.generalError } });
  }
}

async function get(endpoint, credentials) {
  const fullUrl = (endpoint.indexOf(API_ROOT) === -1) ? API_ROOT + endpoint : endpoint
  const headers = { 'Content-Type': 'application/json' };
  const params = { method: 'GET', headers: headers, mode: 'cors' }
  if (credentials) params['credentials'] = 'include'

  try {
    const response = await fetch(fullUrl, params);

    if (response.status == 401) {
      return ({ response: { message: resource.auth.authorize }, success: false });
    }
    if (response.status == 403) {
      return ({ response: { message: resource.auth.forbidden }, success: false });
    }

    if (!response.ok && response.status !== 400) {
      return Promise.reject(response);
    }

    const content = await response.text();
    const json = content.length > 0 ? JSON.parse(content) : {};

    return ({ response: json, success: response.ok });
  }
  catch (error) {
    return ({ error: error.message || 'Something bad happened', response: { message: resource.generalError } });
  }
}

async function upload(param) {
  try {
    const response = await fetch(process.env.CDN_UPLOAD_URL, {
      method: 'POST',
      body: param
    })
    const json = await response.json()
    if (!response.ok && response.status !== 400) {
      return Promise.reject(json);
    }
    return ({ response: json, success: response.ok });
  }
  catch (error) {
    return ({ error: error.message || 'Something bad happened' });
  }
}

function addCache(key, v) {
  localStorage.setItem(key, JSON.stringify(v));
}

function getCache(key) {
  try {
    let v = localStorage.getItem(key);
    return JSON.parse(v)
  } catch (e) { return null }
}

function removeCache(key) {
  localStorage.removeItem(key);
}

function getToken() {
  if (isBrowser) {
    return getCache('token');
  }
  console.log('cookie',process.env.AUTH_COOKIE,cookies.get(process.env.AUTH_COOKIE))
  return cookies.get(process.env.AUTH_COOKIE)
}

export const api = {
  call,
  get,
  upload,
  getCache,
  addCache,
  removeCache,
  isBrowser
}