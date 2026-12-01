import {endSession,sameOrigin} from '../../../../lib/auth';
export const runtime='nodejs';
export async function POST(req:Request){if(!sameOrigin(req))return new Response('Invalid request origin.',{status:403});await endSession();return Response.redirect(new URL('/',req.url),303)}
