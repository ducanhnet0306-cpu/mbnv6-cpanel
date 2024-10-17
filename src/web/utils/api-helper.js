import { toast } from 'react-toastify';
import { resources } from 'resources';

const defaultConfig = { toastIfError: true, toastIfSuccess: false };

/**
 * Func hỗ trợ gọi api.
 * @param {*} service api service.
 * @param {*} input api input.
 * @param {*} config config có dạng như sau:
 * `{
 *    "toastIfError": toast khi có lỗi xảy ra,
 *    "toastIfSuccess": toast khi success + có response.message
 * }`.
 * @returns
 */
export default async function apiHelper(service, input, config) {
  // Merge config với default config, ưu tiên config hơn default.
  const mergedConfig = { ...defaultConfig };
  if (config) {
    for (const key in config) {
      mergedConfig[key] = config[key];
    }
  }

  const { success, response } = await service(input);

  if (success) {
    if (mergedConfig.toastIfSuccess && response.message) {
      toast.success(response.message);
    }
  } else {
    if (mergedConfig.toastIfError) {
      toast.error(response.message || resources.generalError);
    }
  }

  return { success, response };
}

export { apiHelper };
