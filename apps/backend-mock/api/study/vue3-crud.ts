import { eventHandler } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import { getStudyCrudList } from '~/utils/study-crud-data';
import { sleep, unAuthorizedResponse, useResponseSuccess } from '~/utils/response';

export default eventHandler(async (event) => {
  const userInfo = verifyAccessToken(event);
  if (!userInfo) {
    return unAuthorizedResponse(event);
  }

  await sleep(200);
  return useResponseSuccess(getStudyCrudList());
});
