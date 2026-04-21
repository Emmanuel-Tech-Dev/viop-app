import { useState } from 'react';
import { Phone, PhoneOff, PhoneIncoming, Delete } from 'lucide-react';
import useSIP from '../hooks/useSIP';
import useCallStore from '../store/callStore';

const DIALPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

export default function Dashboard() {
  const [dialInput, setDialInput] = useState('');
  const { call, answer, hangup, registered } = useSIP();
  const { callStatus, incomingCall } = useCallStore();

  const press = (key) => setDialInput((p) => p + key);
  const erase = () => setDialInput((p) => p.slice(0, -1));

  return (
    <div className="flex items-center justify-center h-full">
      <div className="bg-gray-800 rounded-2xl p-8 w-80 shadow-2xl">
        <div className="flex items-center justify-center gap-2 mb-6">
          <h2 className="text-white text-lg font-semibold">Softphone</h2>
          <span className={`text-xs px-2 py-1 rounded-full ${registered ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
            {registered ? '● Registered' : '○ Connecting...'}
          </span>
        </div>

        {/* Incoming call banner */}
        {incomingCall && callStatus === 'ringing' && (
          <div className="bg-green-500/20 border border-green-500 rounded-lg p-4 mb-4 text-center">
            <p className="text-green-400 font-medium">📞 Incoming call</p>
            <p className="text-white text-sm">{incomingCall.from}</p>
            <button
              onClick={answer}
              className="mt-3 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg text-sm"
            >
              Answer
            </button>
          </div>
        )}

        {/* Display */}
        <div className="bg-gray-900 rounded-lg px-4 py-3 mb-4 flex items-center justify-between">
          <span className="text-white text-xl tracking-widest">
            {dialInput || <span className="text-gray-600">Enter number</span>}
          </span>
          <button onClick={erase} className="text-gray-500 hover:text-white">
            <Delete size={18} />
          </button>
        </div>

        {/* Status */}
        {callStatus !== 'idle' && (
          <div className="text-center mb-4">
            <span className={`text-sm font-medium px-3 py-1 rounded-full
              ${callStatus === 'ringing' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}`}>
              {callStatus === 'ringing' ? '⏳ Ringing...' : '🟢 Active call'}
            </span>
          </div>
        )}

        {/* Dialpad */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {DIALPAD.map((key) => (
            <button
              key={key}
              onClick={() => press(key)}
              className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-4 rounded-xl text-lg transition"
            >
              {key}
            </button>
          ))}
        </div>

        {/* Call / Hangup */}
        <div className="flex gap-3">
          {callStatus === 'idle' ? (
            <button
              onClick={() => call(dialInput)}
              disabled={!dialInput}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white py-4 rounded-xl flex items-center justify-center gap-2 font-semibold transition"
            >
              <Phone size={20} /> Call
            </button>
          ) : (
            <button
              onClick={hangup}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl flex items-center justify-center gap-2 font-semibold transition"
            >
              <PhoneOff size={20} /> Hang Up
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
