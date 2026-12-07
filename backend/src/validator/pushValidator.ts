import { NextFunction, Request, Response } from "express";
import { sendError } from "../libs/responseHandler";

// The server sends requests to this address, so only real push services count.
const hosts = [
  /^fcm\.googleapis\.com$/,
  /\.push\.apple\.com$/,
  /\.push\.services\.mozilla\.com$/,
  /\.notify\.windows\.com$/,
];

const isEndpoint = (endpoint: any) => {
  if (typeof endpoint !== "string" || endpoint.length > 1000) return false;
  if (!URL.canParse(endpoint)) return false;

  const { protocol, hostname, port, username } = new URL(endpoint);
  if (protocol !== "https:" || port || username) return false;

  return hosts.some((host) => host.test(hostname));
};

const isKey = (key: any, bytes: number) => {
  if (typeof key !== "string" || !/^[\w-]+=*$/.test(key)) return false;

  return Buffer.from(key, "base64url").length === bytes;
};

class PushValidator {
  post(req: Request, res: Response, next: NextFunction) {
    const { endpoint, keys } = req.body;

    const isValid =
      isEndpoint(endpoint) && isKey(keys?.p256dh, 65) && isKey(keys?.auth, 16);
    if (!isValid) return sendError(res, "Invalid subscription", 400);

    next();
  }

  delete(req: Request, res: Response, next: NextFunction) {
    const { endpoint } = req.body;
    if (!isEndpoint(endpoint)) {
      return sendError(res, "Invalid subscription", 400);
    }

    next();
  }
}

export default new PushValidator();
