import shortUUID from "short-uuid";
import inboxService from "./service/inboxService";
import { Server, Socket } from "socket.io";
import { validateToken } from "./libs/token";

const translator = shortUUID();

export class SocketController {
  private io: Server;
  private userSocketMap: Record<string, string> = {};

  constructor(io: Server) {
    this.io = io;
  }

  public init() {
    this.io.use(this.identify);
    this.io.on("connection", this.handleConnection);
  }

  public getRecipientSocketId = (recipientId: string) => {
    return this.userSocketMap[recipientId];
  };

  private identify = async (socket: Socket, next: (error?: Error) => void) => {
    const data = await validateToken(socket.handshake.auth.token);
    if (!data?.id) return next(new Error("Unauthorized"));

    socket.data.userId = data.id;

    next();
  };

  private handleConnection = (socket: Socket) => {
    const userId: string = socket.data.userId;

    socket.join(userId);
    this.userSocketMap[userId] = socket.id;

    this.io.emit("onlineUsers", Object.keys(this.userSocketMap));

    socket.on("disconnect", () => this.handleDisconnect(userId));

    socket.on("join_party", (data) => this.handleJoinParty(socket, data));
    socket.on("leave_party", (data) => this.handleLeaveParty(socket, data));
    socket.on("visibility", (data) => this.handleVisibility(socket, data));
  };

  private handleJoinParty = async (
    socket: Socket,
    data: { partyId: string },
  ) => {
    try {
      const { partyId } = data;
      socket.data.partyId = partyId;

      const isMember = await inboxService.isMember(
        translator.toUUID(partyId),
        translator.toUUID(socket.data.userId),
      );
      const hasLeft = socket.data.partyId !== partyId;

      if (!isMember || hasLeft) return;

      socket.join(partyId);
    } catch (_error) {
      return;
    }
  };

  private handleLeaveParty = (socket: Socket, data?: { partyId: string }) => {
    if (!data) return;

    const { partyId } = data;
    socket.data.partyId = null;
    socket.leave(partyId);
  };

  private handleVisibility = (socket: Socket, data?: { hidden: boolean }) => {
    socket.data.hidden = data?.hidden === true;
  };

  private handleDisconnect = (userId: string) => {
    delete this.userSocketMap[userId];
    this.io.emit("onlineUsers", Object.keys(this.userSocketMap));
  };
}
