import 'isomorphic-unfetch'
import resource from '../resources/common'

const API_ROOT = process.env.API_ROOT;

async function call(url, p, method = 'POST', authorize) {
  const headers = { 'Content-Type': 'application/json' };
  const requestOptions = {
    method: method,
    headers: headers,
    mode: 'cors',
    // credentials: 'include',
  };
  if (authorize) {
    //const token = getCache('token');
    let token='eyJhbGciOiJkaXIiLCJlbmMiOiJBMTI4Q0JDLUhTMjU2IiwidHlwIjoiSldUIn0..6YBzTjQFywhigZlnybDn0w.vy7XCoxa6pZ3ltWniIyBR7CcVWLloxH9F0IkFU2f6qC1UA3lMDif-9NH1Y18vhwphpJ3E7aj6HSXvxU7z5L03jpJ0B9-_dp7ccpje0JhzURThSyKgi-l418ZHwLD2SvYT7S8j1drsbuCgIPgL1G8jZj7fhjUDvpdPfpZrIFvQzDOo5fLW9IMxMe2fUnu_Fy4vpC_zJ2ecEsYuynyZ9Cltxvv-ZDLAIL8fJhFwtlo7MD4EvfgZ_0zfKeEPloMPneB8LimkW-BwzUtkcgNRHqY6-G3y3v2sppDKb7uXYj-yJHBlvdNCkhHyyPjtDZbpjuSNGo1yvQWYFMPfqIqVdyHK08CV1ypFrpE1QEpk7HIRmxS0EOLJqZ4PCiqHLvv5UXdQ7JcPE2A9oVCSwjgseH4kk9sMD2ILzuHtjhv7Tlp4d_M5xecG7V0S9LxsehJSEO0oaFOO9LC1Ah4sT4ygo-JLaquHX3q7S05Ntvsv751zUHb4W3_K25AoTNng19Ovt2DJxydqpTZH9rf5telYGQ4theKVX1DPMUyHNjF7zRzycFUrVm4hU0bnz8gXldvkDOPVGLbXbGBQYSU1E0xByd3Ao1pdShiWMCZyd08lQ55VdG0FTPjlWW_hTBXsvGEXoW-89GTf1uUOnuqyKsfrL1H1QlGV1P-P5rau05eamKZYgFGPqblPW5EpxelHpSDneDXTjkWREBxXrMPH2536O1XVpfn9eStNq2tIQkzkNrY6qQ7s0A_DopSgxF9dkAglWpPC1LxYlMW9okjwaJAe1-AhpmiqZfQrRBz81a4coUH1j5do36Oio7YBiLN5PDILbtdXUF2rZt2-i8UKHVNOrahdfulUpurbZz1izVO7GgCz2LuNACvpOa4MA5ueOXCuHXWE8oGu4xp-Hv_33zlz0DT831fYNEBIFngjmAQhU2EX2ifdFAmhU4cFcYQDYLVKev5McLADelOK9CD3RKzZNCGhaHvj-uavmsJtPxSkmhijl0rEWuVQGDtQbUaTFuNKQi-fm-0jkktx2RqGjGc_1-TUjfcVVCsLkThr4_F3U6c2MzczYW2LfVUT1ELpd9fs0OdV8xmatka1V3uzO1vHwGo5W1TmmK9VfjT-jpW_RWacED82rvpfk5DjCwg_Mz4U661-qdoP2APQ4isvIn18SqqolApN2ZLFtdRDkv_WUEFpiLGQGqnneg4u7ELOi051JtmcT-ExgpcDYH-BrjxneqQK1psqzEZwRIFTbcfoVn8ovthFydzHfbC3jGrNalGC1vI.giSao79Aqz28pp7qGyBofw'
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
    if (!response.ok && response.status !== 400) {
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

export const api = {
  call,
  get,
  upload,
  getCache,
  addCache,
  removeCache
}