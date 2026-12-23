import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { toast } from "react-hot-toast";
import type { FeedbackKind } from "../data/notificationFeedback";
import { UI } from "../data/uiTexts";
import {
  readStoredSession,
  type StoredSession,
  writeStoredSession,
} from "../services/resumeSession";
import { playerMessage } from "../shared/playerMessage";
import { normalizeRoomId } from "../shared/roomId";
import { poolVersion } from "../shared/textPools";
import { socket } from "../socket";
import type {
  BoardAssignment,
  BoardSize,
  RoomPlayer,
  RoundSummary,
} from "../types/bingo";
import type { RoomSettings } from "../types/occasion";
import type {
  MarkNotification,
  ResumeResult,
  RoundReadiness,
} from "../types/socket";
import { isValidBoardAssignment } from "../utils/boardAssignment";
import { activeIcons, getOccasion, sourceLabel } from "../utils/occasion";
import { usePlayerNotices } from "./usePlayerNotices";

const RESUME_TIMEOUT_MS = 8000;
const MAX_RESUME_ATTEMPTS = 2;

function subscribeConnection(onChange: () => void) {
  socket.on("connect", onChange);
  socket.on("disconnect", onChange);
  return () => {
    socket.off("connect", onChange);
    socket.off("disconnect", onChange);
  };
}

interface JoinRequest extends RoomSettings {
  roomId: string;
  size: BoardSize;
  user: string;
}

export function useGameSession(
  onSizeAssigned: (size: BoardSize) => void,
  onSettingsAssigned: (settings: RoomSettings) => void,
  signal: (kind: FeedbackKind) => void,
) {
  const connected = useSyncExternalStore(
    subscribeConnection,
    () => socket.connected,
  );
  const [board, setBoard] = useState<BoardAssignment | null>(null);
  const [boardEpoch, setBoardEpoch] = useState(0);
  const [summary, setSummary] = useState<RoundSummary | null>(null);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [readiness, setReadiness] = useState<
    Pick<RoundReadiness, "ready" | "members">
  >({
    ready: [],
    members: [],
  });
  const [joining, setJoining] = useState(false);
  // True while a started game waits for the connection to return.
  const [offline, setOffline] = useState(false);
  const [resuming, setResuming] = useState(false);
  // Socket.IO may deliver the next event before React commits the previous update.
  const activeBoard = useRef<BoardAssignment | null>(null);
  const pendingJoin = useRef<(JoinRequest & { joinRequestId: string }) | null>(
    null,
  );
  const joinTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearJoinTimer = useCallback(() => {
    if (joinTimer.current !== null) clearTimeout(joinTimer.current);
    joinTimer.current = null;
  }, []);
  const roundFinished = useRef(false);
  const [initialSession] = useState(readStoredSession);
  const session = useRef<StoredSession | null>(initialSession);
  const resumeInFlight = useRef(false);
  const resumeRun = useRef(0);
  const resumeAttempts = useRef(0);
  const attemptResumeRef = useRef<() => void>(() => {});

  const rememberSession = useCallback((next: StoredSession | null) => {
    session.current = next;
    writeStoredSession(next);
  }, []);

  // The token lets the server free the seat even when the leave is sent
  // from a new connection (the player left while the connection was lost).
  const emitLeave = useCallback((roomId: string, token?: string) => {
    const secret =
      token ??
      (session.current?.roomId === roomId ? session.current.token : "");
    socket.emit("leave-room", secret ? { roomId, token: secret } : { roomId });
  }, []);

  const finishJoin = useCallback(() => {
    clearJoinTimer();
    pendingJoin.current = null;
    setJoining(false);
  }, [clearJoinTimer]);

  const reset = useCallback(() => {
    finishJoin();
    rememberSession(null);
    activeBoard.current = null;
    roundFinished.current = false;
    setBoard(null);
    setSummary(null);
    setPlayers([]);
    setReadiness({ ready: [], members: [] });
    setOffline(false);
    toast.dismiss("connection-lost");
  }, [finishJoin, rememberSession]);

  const applyResumed = useCallback(
    (result: Extract<ResumeResult, { ok: true }>, hadBoard: boolean) => {
      const resumed = result.board;
      if (
        !isValidBoardAssignment(resumed) ||
        !resumed.sessionToken ||
        resumed.roomId !== session.current?.roomId
      ) {
        emitLeave(resumed.roomId, resumed.sessionToken);
        reset();
        toast.error(UI.invalidBoard);
        return;
      }
      onSettingsAssigned(resumed);
      onSizeAssigned(resumed.size);
      activeBoard.current = resumed;
      roundFinished.current = result.summary !== null;
      rememberSession({ roomId: resumed.roomId, token: resumed.sessionToken });
      setBoard(resumed);
      setBoardEpoch((epoch) => epoch + 1);
      setSummary(result.summary);
      setReadiness(
        result.readiness
          ? { ready: result.readiness.ready, members: result.readiness.members }
          : { ready: [], members: [] },
      );
      setOffline(false);
      toast.dismiss("connection-lost");
      if (hadBoard) toast.success(UI.resumed);
    },
    [onSettingsAssigned, onSizeAssigned, reset, rememberSession, emitLeave],
  );

  const attemptResume = useCallback(() => {
    const stored = session.current;
    if (!stored || resumeInFlight.current || pendingJoin.current) return;
    resumeInFlight.current = true;
    const run = ++resumeRun.current;
    setResuming(true);
    socket
      .timeout(RESUME_TIMEOUT_MS)
      .emit(
        "resume-session",
        { roomId: stored.roomId, token: stored.token },
        (error, result) => {
          // A connection loss invalidates the run; the next "connect" starts a new one.
          if (run !== resumeRun.current) return;
          resumeInFlight.current = false;
          setResuming(false);
          if (session.current?.token !== stored.token) return;
          if (error && resumeAttempts.current < MAX_RESUME_ATTEMPTS) {
            // A late answer does not mean the session is gone: the server may
            // already hold the seat for this connection, and resuming is idempotent.
            resumeAttempts.current += 1;
            attemptResumeRef.current();
            return;
          }
          if (error || !result?.ok) {
            const hadBoard = activeBoard.current !== null;
            // Without an answer the seat may still exist; free it explicitly.
            if (error) emitLeave(stored.roomId, stored.token);
            reset();
            if (hadBoard) toast.error(UI.sessionExpired);
            return;
          }
          resumeAttempts.current = 0;
          applyResumed(result, activeBoard.current !== null);
        },
      );
  }, [applyResumed, reset, emitLeave]);

  usePlayerNotices(activeBoard, signal);

  useEffect(() => {
    attemptResumeRef.current = attemptResume;
  }, [attemptResume]);

  useEffect(() => {
    if (socket.connected) attemptResume();
  }, [attemptResume]);

  useEffect(() => {
    const roomIcons = () => activeIcons(activeBoard.current);
    const inActiveRoom = (event: { roomId: string }) =>
      event.roomId === activeBoard.current?.roomId;
    const onConnect = () => {
      resumeAttempts.current = 0;
      attemptResume();
    };
    const onDisconnect = (reason: string) => {
      const hadActiveBoard = activeBoard.current !== null;
      finishJoin();
      resumeRun.current += 1;
      resumeInFlight.current = false;
      setResuming(false);
      if (reason !== "io client disconnect" && session.current) {
        if (activeBoard.current) {
          setOffline(true);
          toast.error(UI.connectionLost, { id: "connection-lost" });
        }
        // The server closed the connection; Socket.IO will not retry on its own.
        if (reason === "io server disconnect") socket.connect();
        return;
      }
      reset();
      if (hadActiveBoard) toast.error(UI.disconnected);
    };
    const onConnectError = () => {
      finishJoin();
      toast.error(UI.connectionError, { id: "connection-error" });
    };
    const onJoinAccepted = (assignment: BoardAssignment) => {
      const request = pendingJoin.current;
      if (
        assignment.joinRequestId &&
        assignment.joinRequestId !== request?.joinRequestId
      )
        return;
      if (
        assignment.roomId !== (request?.roomId ?? activeBoard.current?.roomId)
      ) {
        emitLeave(assignment.roomId, assignment.sessionToken);
        return;
      }
      finishJoin();
      if (!isValidBoardAssignment(assignment)) {
        emitLeave(assignment.roomId, assignment.sessionToken);
        reset();
        toast.error(UI.invalidBoard);
        return;
      }
      onSettingsAssigned(assignment);
      onSizeAssigned(assignment.size);
      if (request && assignment.size !== request.size) {
        toast(UI.sizeAdjusted(assignment.size), {
          icon: getOccasion(assignment.occasion).icons.notice,
        });
      }
      if (assignment.sessionToken) {
        rememberSession({
          roomId: assignment.roomId,
          token: assignment.sessionToken,
        });
      }
      activeBoard.current = assignment;
      roundFinished.current = false;
      setBoard(assignment);
      setSummary(null);
      setReadiness({ ready: [], members: [] });
    };
    const onJoinRejected = ({
      reason,
      joinRequestId,
      serverTextsVersion,
      roomSettings,
    }: {
      reason: string;
      joinRequestId?: string;
      serverTextsVersion?: string;
      roomSettings?: RoomSettings;
    }) => {
      if (joinRequestId && joinRequestId !== pendingJoin.current?.joinRequestId)
        return;
      const request = pendingJoin.current;
      finishJoin();
      if (reason === "room-settings-changed" && roomSettings) {
        onSettingsAssigned(roomSettings);
        toast(
          UI.roomSettingsChanged(
            getOccasion(roomSettings.occasion).name,
            sourceLabel(roomSettings.source),
          ),
          { icon: getOccasion(roomSettings.occasion).icons.notice },
        );
        return;
      }
      toast.error(
        reason === "name-taken"
          ? UI.nameTaken
          : reason === "room-name-reserved"
            ? UI.roomNameReserved
            : reason === "not-enough-texts"
              ? UI.notEnoughTexts
              : reason === "texts-version-mismatch"
                ? UI.versionMismatch
                : reason === "client-outdated"
                  ? UI.clientOutdated
                  : UI.joinError,
      );
      if (reason === "texts-version-mismatch" && request) {
        console.warn("Client and server text versions do not match", {
          client: poolVersion(request),
          server: serverTextsVersion ?? "unknown",
        });
      }
    };
    const onRequestRejected = ({
      event,
      joinRequestId,
    }: {
      event: string;
      joinRequestId?: string;
    }) => {
      if (event === "join-room") {
        if (
          joinRequestId &&
          joinRequestId !== pendingJoin.current?.joinRequestId
        )
          return;
        finishJoin();
      }
      toast.error(UI.requestRejected, { id: "request-rejected" });
    };
    const onRoomState = (state: { roomId: string; players: RoomPlayer[] }) => {
      if (inActiveRoom(state)) setPlayers(state.players);
    };
    const isCurrentRound = (event: { roomId: string; roundId: string }) =>
      event.roomId === activeBoard.current?.roomId &&
      event.roundId === activeBoard.current?.roundId;
    const onRoundEnded = (result: RoundSummary) => {
      if (!isCurrentRound(result) || roundFinished.current) return;
      roundFinished.current = true;
      setSummary(result);
      toast.success(
        `${playerMessage(result.winner.user, "win")} — ${UI.bingo}`,
      );
      signal("win");
    };
    const onRoundReady = (state: RoundReadiness) => {
      if (isCurrentRound(state)) setReadiness(state);
    };
    const onMark = (event: MarkNotification) => {
      if (!isCurrentRound(event) || roundFinished.current) return;
      toast(
        `${playerMessage(event.user, event.marked ? "mark" : "unmark")}: "${event.text}"`,
        {
          icon: event.marked ? roomIcons().mark : roomIcons().unmark,
        },
      );
      signal("mark");
    };
    const onSessionReplaced = (notice: { roomId: string }) => {
      if (!inActiveRoom(notice)) return;
      reset();
      toast.error(UI.sessionReplaced);
    };
    // Mobile browsers may stop reconnecting while the page is in the background.
    const reconnectWhenVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (socket.connected) attemptResume();
      else socket.connect();
    };
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("join-accepted", onJoinAccepted);
    socket.on("join-rejected", onJoinRejected);
    socket.on("request-rejected", onRequestRejected);
    socket.on("room-state", onRoomState);
    socket.on("round-ended", onRoundEnded);
    socket.on("round-ready", onRoundReady);
    socket.on("mark", onMark);
    socket.on("session-replaced", onSessionReplaced);
    document.addEventListener("visibilitychange", reconnectWhenVisible);
    window.addEventListener("pageshow", reconnectWhenVisible);
    window.addEventListener("focus", reconnectWhenVisible);
    window.addEventListener("online", reconnectWhenVisible);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("join-accepted", onJoinAccepted);
      socket.off("join-rejected", onJoinRejected);
      socket.off("request-rejected", onRequestRejected);
      socket.off("room-state", onRoomState);
      socket.off("round-ended", onRoundEnded);
      socket.off("round-ready", onRoundReady);
      socket.off("mark", onMark);
      socket.off("session-replaced", onSessionReplaced);
      document.removeEventListener("visibilitychange", reconnectWhenVisible);
      window.removeEventListener("pageshow", reconnectWhenVisible);
      window.removeEventListener("focus", reconnectWhenVisible);
      window.removeEventListener("online", reconnectWhenVisible);
    };
  }, [
    onSizeAssigned,
    onSettingsAssigned,
    reset,
    signal,
    finishJoin,
    attemptResume,
    emitLeave,
    rememberSession,
  ]);

  useEffect(() => () => clearJoinTimer(), [clearJoinTimer]);

  function join(request: JoinRequest) {
    if (
      !socket.connected ||
      pendingJoin.current ||
      resumeInFlight.current ||
      !request.roomId.trim() ||
      !request.user.trim()
    )
      return;
    const normalized = {
      ...request,
      roomId: normalizeRoomId(request.roomId),
      user: request.user.trim(),
      joinRequestId: crypto.randomUUID(),
    };
    pendingJoin.current = normalized;
    setJoining(true);
    joinTimer.current = setTimeout(() => {
      if (pendingJoin.current?.joinRequestId !== normalized.joinRequestId)
        return;
      finishJoin();
      emitLeave(normalized.roomId);
      toast.error(UI.joinTimeout);
    }, 8000);
    socket.emit("join-room", {
      ...normalized,
      textsVersion: poolVersion(normalized),
    });
  }

  function leave() {
    if (activeBoard.current) emitLeave(activeBoard.current.roomId);
    reset();
  }

  function restart() {
    if (summary)
      socket.emit("round-restart", {
        roomId: summary.roomId,
        roundId: summary.roundId,
      });
  }

  return {
    connected,
    board,
    boardKey: board ? `${board.roundId}:${boardEpoch}` : null,
    summary,
    players,
    readiness,
    joining,
    offline,
    resuming,
    join,
    leave,
    restart,
    selfId: socket.id,
  };
}
