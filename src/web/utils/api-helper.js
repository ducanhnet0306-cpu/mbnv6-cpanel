import { toast } from 'react-toastify';
import { resources } from 'resources';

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
export default async function apiHelper(
  service,
  input,
  config = { toastIfError: true }
) {
  const { success, response } = await service(input);

  if (success) {
    if (config.toastIfSuccess && response.message) {
      toast.success(response.message);
    }
  } else {
    if (config.toastIfError) {
      toast.error(response.message || resources.generalError);
    }
  }

  return { success, response };
}

export { apiHelper };
