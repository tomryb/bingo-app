import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { toast } from "react-hot-toast";
import { ICONS } from "../data/icons";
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
  PlayerIdentity,
  RoundSummary,
  TextSource,
} from "../types/bingo";
import type {
  MarkNotification,
  ResumeResult,
  RoundReadiness,
} from "../types/socket";
import { isValidBoardAssignment } from "../utils/boardAssignment";

const RESUME_TIMEOUT_MS = 8000;

function subscribeConnection(onChange: () => void) {
  socket.on("connect", onChange);
  socket.on("disconnect", onChange);
  return () => {
    socket.off("connect", onChange);
    socket.off("disconnect", onChange);
  };
}

interface JoinRequest {
  roomId: string;
  size: BoardSize;
  user: string;
  source: TextSource;
}

export function useGameSession(
  onSizeAssigned: (size: BoardSize) => void,
  onSourceAssigned: (source: TextSource) => void,
  signal: (kind: FeedbackKind) => void,
) {
  const connected = useSyncExternalStore(
    subscribeConnection,
    () => socket.connected,
  );
  const [board, setBoard] = useState<BoardAssignment | null>(null);
  const [boardEpoch, setBoardEpoch] = useState(0);
  const [summary, setSummary] = useState<RoundSummary | null>(null);
  const [players, setPlayers] = useState<PlayerIdentity[]>([]);
  const [readiness, setReadiness] = useState<
    Pick<RoundReadiness, "ready" | "members">
  >({ ready: [], members: [] });
  const [joining, setJoining] = useState(false);
  const [offline, setOffline] = useState(false);
  const [resuming, setResuming] = useState(false);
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

  const rememberSession = useCallback((next: StoredSession | null) => {
    session.current = next;
    writeStoredSession(next);
  }, []);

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
      onSizeAssigned(resumed.size);
      onSourceAssigned(resumed.source);
      activeBoard.current = resumed;
      roundFinished.current = result.summary !== null;
      rememberSession({ roomId: resumed.roomId, token: resumed.sessionToken });
      setBoard(resumed);
      setBoardEpoch((value) => value + 1);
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
    [emitLeave, onSizeAssigned, onSourceAssigned, rememberSession, reset],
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
          if (run !== resumeRun.current) return;
          resumeInFlight.current = false;
          setResuming(false);
          if (session.current?.token !== stored.token) return;
          if (error) {
            setOffline(true);
            toast.error(UI.connectionLost, { id: "connection-lost" });
            return;
          }
          if (!result?.ok) {
            const hadBoard = activeBoard.current !== null;
            reset();
            if (hadBoard) toast.error(UI.sessionExpired);
            return;
          }
          applyResumed(result, activeBoard.current !== null);
        },
      );
  }, [applyResumed, reset]);

  useEffect(() => {
    if (socket.connected) attemptResume();
  }, [attemptResume]);

  useEffect(() => {
    const onConnect = () => attemptResume();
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
      onSizeAssigned(assignment.size);
      onSourceAssigned(assignment.source);
      if (request && assignment.size !== request.size)
        toast(UI.sizeAdjusted(assignment.size), { icon: ICONS.bell });
      if (assignment.sessionToken)
        rememberSession({
          roomId: assignment.roomId,
          token: assignment.sessionToken,
        });
      activeBoard.current = assignment;
      roundFinished.current = false;
      setBoard(assignment);
      setSummary(null);
      setReadiness({ ready: [], members: [] });
      setOffline(false);
    };
    const onJoinRejected = ({
      reason,
      joinRequestId,
      serverTextsVersion,
    }: {
      reason: string;
      joinRequestId?: string;
      serverTextsVersion?: string;
    }) => {
      if (joinRequestId && joinRequestId !== pendingJoin.current?.joinRequestId)
        return;
      finishJoin();
      toast.error(
        reason === "name-taken"
          ? UI.nameTaken
          : reason === "not-enough-texts"
            ? UI.notEnoughTexts
            : reason === "source-changed"
              ? UI.sourceChanged
              : reason === "texts-version-mismatch"
                ? UI.versionMismatch
                : UI.joinError,
      );
      if (reason === "texts-version-mismatch")
        console.warn("Client and server text versions do not match", {
          server: serverTextsVersion ?? "unknown",
        });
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
    const onRoomState = (state: {
      roomId: string;
      players: PlayerIdentity[];
    }) => {
      if (state.roomId === activeBoard.current?.roomId)
        setPlayers(state.players);
    };
    const isCurrentRound = (event: { roomId: string; roundId: string }) =>
      event.roomId === activeBoard.current?.roomId &&
      event.roundId === activeBoard.current?.roundId;
    const onRoundEnded = (result: RoundSummary) => {
      if (!isCurrentRound(result)) return;
      const wasFinished = roundFinished.current;
      roundFinished.current = true;
      setSummary(result);
      if (wasFinished) return;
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
        { icon: event.marked ? ICONS.bell : ICONS.snowflake },
      );
      signal("mark");
    };
    const onUserJoined = (event: PlayerIdentity & { roomId: string }) => {
      if (
        event.roomId !== activeBoard.current?.roomId ||
        event.id === socket.id
      )
        return;
      toast.success(playerMessage(event.user, "join"), { icon: ICONS.wave });
    };
    const onUserLeft = (event: PlayerIdentity & { roomId: string }) => {
      if (event.roomId !== activeBoard.current?.roomId) return;
      toast(playerMessage(event.user, "leave"), { icon: ICONS.wave });
    };
    const onSessionReplaced = (notice: { roomId: string }) => {
      if (notice.roomId !== activeBoard.current?.roomId) return;
      reset();
      toast.error(UI.sessionReplaced);
    };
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
    socket.on("user-joined", onUserJoined);
    socket.on("user-left", onUserLeft);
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
      socket.off("user-joined", onUserJoined);
      socket.off("user-left", onUserLeft);
      socket.off("session-replaced", onSessionReplaced);
      document.removeEventListener("visibilitychange", reconnectWhenVisible);
      window.removeEventListener("pageshow", reconnectWhenVisible);
      window.removeEventListener("focus", reconnectWhenVisible);
      window.removeEventListener("online", reconnectWhenVisible);
    };
  }, [
    attemptResume,
    emitLeave,
    finishJoin,
    onSizeAssigned,
    onSourceAssigned,
    rememberSession,
    reset,
    signal,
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
      textsVersion: poolVersion(normalized.source),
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
