import { eventHandler, getRouterParam } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { deleteStudyCrudItem } from '~/utils/study-crud-data';
import {
  sleep,
  unAuthorizedResponse,
  useResponseError,
  useResponseSuccess,
} from '~/utils/response';

export default eventHandler(async (event) => {
  const userInfo = verifyAccessToken(event);
  if (!userInfo) {
    return unAuthorizedResponse(event);
  }

  const id = getRouterParam(event, 'id');
  if (!id) {
    return useResponseError('Id is required');
  }

  const success = deleteStudyCrudItem(id);
  if (!success) {
    return useResponseError('Item not found');
  }

  await sleep(200);
  return useResponseSuccess(null);
});
