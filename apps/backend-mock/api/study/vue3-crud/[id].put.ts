import { eventHandler, getRouterParam, readBody } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { type StudyCrudPayload, updateStudyCrudItem } from '~/utils/study-crud-data';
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

  const body = await readBody<StudyCrudPayload>(event);
  const updated = updateStudyCrudItem(id, body || {});
  if (!updated) {
    return useResponseError('Item not found');
  }

  await sleep(200);
  return useResponseSuccess(updated);
});
