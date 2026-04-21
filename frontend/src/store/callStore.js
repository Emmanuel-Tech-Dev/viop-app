import { create } from 'zustand';

const useCallStore = create((set) => ({
  activeCall:   null,
  callStatus:   'idle', // idle | ringing | active | ended
  incomingCall: null,

  setActiveCall:   (call)   => set({ activeCall: call }),
  setCallStatus:   (status) => set({ callStatus: status }),
  setIncomingCall: (call)   => set({ incomingCall: call }),
  clearCall:       ()       => set({ activeCall: null, callStatus: 'idle', incomingCall: null }),
}));

export default useCallStore;
