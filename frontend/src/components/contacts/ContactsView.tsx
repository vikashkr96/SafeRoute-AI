import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Phone,
  Mail,
  ShieldCheck,
  Send,
  Trash2,
  CheckCircle2,
  Star,
  AlertCircle
} from 'lucide-react';
import { useSafety } from '../../context/SafetyContext';
import { api } from '../../services/api';

export const ContactsView: React.FC = () => {
  const { trustedContacts, refreshDashboard, sendContactTestAlert } = useSafety();

  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [relationship, setRelationship] = useState<string>('Mother');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [priority, setPriority] = useState<number>(2);
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    try {
      await api.addContact({
        name,
        relationship_type: relationship,
        phone,
        email: email || undefined,
        priority
      });
      setIsAdding(false);
      setName('');
      setPhone('');
      setEmail('');
      refreshDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteContact(id);
      refreshDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTestAlert = async (id: number) => {
    try {
      const msg = await sendContactTestAlert(id);
      setTestResult(msg);
      setTimeout(() => setTestResult(null), 6000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Emergency Network</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Trusted Safety Guardians
          </h1>
          <p className="text-xs text-slate-300">
            Contacts notified automatically in priority order when an anomaly or SOS event is triggered.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-transform active:scale-95 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          {isAdding ? 'Cancel' : 'Add Guardian'}
        </button>
      </div>

      {/* Test Alert Feedback Toast */}
      {testResult && (
        <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5 shadow-lg animate-pulse">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
          <span>{testResult}</span>
        </div>
      )}

      {/* Add Contact Form Modal/Card */}
      {isAdding && (
        <form onSubmit={handleAdd} className="glass-panel p-6 rounded-3xl border border-indigo-500/30 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">New Trusted Guardian</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Elena Jenkins"
                className="w-full py-2 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Relationship</label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="w-full py-2 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
                <option value="Brother">Brother</option>
                <option value="Sister">Sister</option>
                <option value="Partner">Partner</option>
                <option value="Friend">Friend</option>
                <option value="Colleague">Colleague</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full py-2 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Escalation Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value))}
                className="w-full py-2 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value={1}>Priority 1 (First Contacted)</option>
                <option value={2}>Priority 2 (Second Contacted)</option>
                <option value={3}>Priority 3 (Tertiary Contact)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md"
            >
              Save Guardian
            </button>
          </div>
        </form>
      )}

      {/* Contacts List */}
      <div className="space-y-3.5">
        {trustedContacts.map((c) => (
          <div
            key={c.id}
            className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-extrabold text-base">
                P{c.priority}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">{c.name}</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    {c.relationship_type}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> {c.phone}
                  </span>
                  {c.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" /> {c.email}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleTestAlert(c.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-semibold border border-slate-700 transition-all hover:border-indigo-500"
              >
                <Send className="w-3.5 h-3.5" />
                Test Alert
              </button>
              <button
                onClick={() => handleDelete(c.id)}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 transition-all"
                title="Remove Contact"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
