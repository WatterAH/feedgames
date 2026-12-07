import shortUUID from "short-uuid";
import { Alert } from "../interfaces/Alert";
import { Message } from "../interfaces/Party";
import { Notification } from "../interfaces/Push";

const translator = shortUUID();

const trim = (text: string) => {
  const maxLength = 150;
  if (text.length <= maxLength) return text;

  return `${text.slice(0, maxLength).trim()}...`;
};

export const buildReply = (alert: Alert): Notification => {
  const { id, actor, post } = alert;

  return {
    title: `${actor.name} te respondió`,
    body: trim(post?.text || "Mira su respuesta"),
    url: `/p/${translator.fromUUID(post!.id!)}`,
    tag: `reply-${id}`,
  };
};

export const buildFollow = (alert: Alert): Notification => {
  const { actor } = alert;
  const actorId = translator.fromUUID(actor.id);

  return {
    title: `${actor.name} comenzó a seguirte`,
    body: "Échale un ojo a su perfil",
    url: `/u/${actorId}`,
    tag: `follow-${actorId}`,
  };
};

export const buildMessage = (message: Message): Notification => {
  const { party_id, user, content } = message;
  const partyId = translator.fromUUID(party_id);

  return {
    title: user.name,
    body: trim(content),
    url: `/party/${partyId}`,
    tag: `party-${partyId}`,
  };
};
