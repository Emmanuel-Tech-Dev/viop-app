import { useEffect, useRef, useState } from "react";
import {
  UserAgent,
  Registerer,
  Inviter,
  SessionState,
  RegistererState,
} from "sip.js";
import useCallStore from "../store/callStore";
import useAuthStore from "../store/authStore";

const attachAudio = (pc) => {
  const receivers = pc.getReceivers();
  console.log("Receivers:", receivers.length);
  receivers.forEach((receiver) => {
    console.log(
      "Receiver track:",
      receiver.track?.kind,
      receiver.track?.readyState,
    );
    if (receiver.track && receiver.track.kind === "audio") {
      const stream = new MediaStream([receiver.track]);
      const audio = document.createElement("audio");
      audio.srcObject = stream;
      audio.autoplay = true;
      document.body.appendChild(audio);
      audio.play().catch(console.error);
    }
  });

  // Also listen for future tracks
  pc.ontrack = (event) => {
    console.log("Track received:", event.track.kind);
    if (event.track.kind === "audio") {
      const audio = document.createElement("audio");
      audio.srcObject = event.streams[0] || new MediaStream([event.track]);
      audio.autoplay = true;
      document.body.appendChild(audio);
      audio.play().catch(console.error);
    }
  };
};

export default function useSIP() {
  const uaRef = useRef(null);
  const sessionRef = useRef(null);
  const registererRef = useRef(null);
  const [registered, setRegistered] = useState(false);
  const { user } = useAuthStore();
  const { setCallStatus, setIncomingCall, setActiveCall, clearCall } =
    useCallStore();

  useEffect(() => {
    if (!user) return;

    const uri = UserAgent.makeURI(`sip:${user.sip_extension}@localhost`);
    if (!uri) {
      console.error("Invalid SIP URI");
      return;
    }

    const ua = new UserAgent({
      uri,
      transportOptions: {
        server: "ws://localhost:8088/ws",
      },
      authorizationUsername: user.sip_extension,
      authorizationPassword: user.sip_password,
      logLevel: "warn",
      sessionDescriptionHandlerFactoryOptions: {
        constraints: { audio: true, video: false },
        peerConnectionConfiguration: {
          iceServers: [],
          iceTransportPolicy: "all",
        },
      },
    });

    const registerer = new Registerer(ua);
    registererRef.current = registerer;

    registerer.stateChange.addListener((state) => {
      console.log("Registerer state:", state);
      if (state === RegistererState.Registered) {
        setRegistered(true);
        console.log(`✅ SIP registered as ${user.sip_extension}`);
      } else if (state === RegistererState.Unregistered) {
        setRegistered(false);
      }
    });

    ua.delegate = {
      onInvite: (invitation) => {
        sessionRef.current = invitation;
        setIncomingCall({
          from:
            invitation.remoteIdentity.displayName ||
            invitation.remoteIdentity.uri.user,
          invitation,
        });
        setCallStatus("ringing");

        invitation.stateChange.addListener((state) => {
          console.log("Incoming call state:", state);
          if (state === SessionState.Established) {
            setCallStatus("active");
            const pc = invitation.sessionDescriptionHandler?.peerConnection;
            if (pc) attachAudio(pc);
          }
          if (state === SessionState.Terminated) clearCall();
        });
      },
    };

    ua.start()
      .then(() => registerer.register())
      .catch((e) => console.error("SIP start error:", e));

    uaRef.current = ua;

    return () => {
      registerer.unregister().catch(() => {});
      ua.stop().catch(() => {});
    };
  }, [user]);

  const call = (extension) => {
    if (!uaRef.current) {
      console.error("UA not initialized");
      return;
    }
    if (!registered) {
      console.error("Not registered yet");
      return;
    }

    const target = UserAgent.makeURI(`sip:${extension}@localhost`);
    if (!target) {
      console.error("Invalid target URI");
      return;
    }

    const inviter = new Inviter(uaRef.current, target, {
      sessionDescriptionHandlerOptions: {
        constraints: { audio: true, video: false },
      },
    });

    sessionRef.current = inviter;
    setActiveCall({ to: extension });
    setCallStatus("ringing");

    inviter.stateChange.addListener((state) => {
      console.log("Call state:", state);
      if (state === SessionState.Established) {
        setCallStatus("active");
        const pc = inviter.sessionDescriptionHandler?.peerConnection;
        if (pc) attachAudio(pc);
      }
      if (state === SessionState.Terminated) clearCall();
    });

    inviter.invite().catch((e) => {
      console.error("Invite error:", e);
      clearCall();
    });
  };

  const answer = () => {
    const invitation = sessionRef.current;
    if (!invitation) return;

    invitation
      .accept({
        sessionDescriptionHandlerOptions: {
          constraints: { audio: true, video: false },
        },
      })
      .then(() => {
        setCallStatus("active");
        const pc = invitation.sessionDescriptionHandler?.peerConnection;
        if (pc) attachAudio(pc);
      })
      .catch(console.error);
  };

  const hangup = () => {
    sessionRef.current?.dispose().catch(() => {});
    clearCall();
  };

  return { call, answer, hangup, registered };
}
