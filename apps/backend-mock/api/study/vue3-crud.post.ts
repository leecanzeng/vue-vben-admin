import { eventHandler, readBody } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { createStudyCrudItem, type StudyCrudPayload } from '~/utils/study-crud-data';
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

  const body = await readBody<StudyCrudPayload>(event);
  if (!body?.title?.trim()) {
    return useResponseError('Title is required');
  }

  await sleep(300);
  return useResponseSuccess(createStudyCrudItem(body));
});
