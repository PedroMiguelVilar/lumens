"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BellPlus, Pencil, Plus, Trash2 } from "lucide-react";
import { useLumens, type AlertItem } from "@/components/lumens-provider";
import { LumensShell } from "@/components/lumens-shell";

export function AlertsPage() {
  const { alerts, createAlert, updateAlert, removeAlert, toggleAlert, quotes } = useLumens();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<AlertItem, "id">>({
    asset: "BTC",
    condition: "above",
    price: 69000,
    channel: "popup",
    active: true,
  });

  const onCreate = () => {
    setEditingId(null);
    setForm({ asset: "BTC", condition: "above", price: 69000, channel: "popup", active: true });
    setOpen(true);
  };

  const onEdit = (item: AlertItem) => {
    setEditingId(item.id);
    setForm({ asset: item.asset, condition: item.condition, price: item.price, channel: item.channel, active: item.active });
    setOpen(true);
  };

  const onSave = () => {
    if (editingId) {
      updateAlert(editingId, form);
    } else {
      createAlert(form);
    }
    setOpen(false);
  };

  return (
    <LumensShell title="Alerts Center" subtitle="Create and manage threshold alerts">
      <div className="mb-4 flex justify-end">
        <motion.button
          whileHover={{ scale: 1.04, boxShadow: "0 0 24px rgba(18,255,96,0.38)" }}
          whileTap={{ scale: 0.96 }}
          onClick={onCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#12ff60] px-4 py-2 font-medium text-[#0a170d]"
        >
          <BellPlus size={16} />
          New Alert
        </motion.button>
      </div>

      <motion.div initial="hidden" animate="show" variants={stagger} className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Panel>
          <h3 className="mb-3 text-2xl font-semibold">Active Rules</h3>
          <div className="space-y-2">
            {alerts.map((item) => (
              <motion.article
                key={item.id}
                whileHover={{ backgroundColor: "rgba(20,255,99,0.06)" }}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0d1210] p-3"
              >
                <div>
                  <p className="text-lg font-medium">{item.asset} {item.condition} ${item.price.toLocaleString()}</p>
                  <p className="text-sm text-[#7e8b7e]">Channel: {item.channel.toUpperCase()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleAlert(item.id)}
                    className={`rounded-full px-3 py-1 text-xs ${item.active ? "bg-[#143b25] text-[#73f4a2]" : "bg-[#2a2f2b] text-[#9da8a0]"}`}
                  >
                    {item.active ? "Active" : "Paused"}
                  </button>
                  <button onClick={() => onEdit(item)} className="rounded-lg border border-white/10 p-2"><Pencil size={14} /></button>
                  <button onClick={() => removeAlert(item.id)} className="rounded-lg border border-white/10 p-2"><Trash2 size={14} /></button>
                </div>
              </motion.article>
            ))}
          </div>
        </Panel>

        <Panel>
          <h3 className="mb-3 text-2xl font-semibold">Triggered History</h3>
          <div className="space-y-3 text-sm text-[#b4c0b5]">
            {alerts.slice(0, 4).map((a, i) => (
              <Timeline key={a.id} text={`${a.asset} ${a.condition} ${formatPrice(a.price)} • now ${formatPrice(quotes[a.asset] ?? 0)}`} time={`${(i + 1) * 7}m ago`} />
            ))}
          </div>
        </Panel>
      </motion.div>

      {open && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/60 p-4">
          <motion.div initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d1210] p-4">
            <h4 className="mb-3 text-xl font-semibold">{editingId ? "Edit Alert" : "Create Alert"}</h4>
            <div className="space-y-3">
              <Field label="Asset">
                <input value={form.asset} onChange={(e) => setForm((v) => ({ ...v, asset: e.target.value.toUpperCase() }))} className="w-full rounded-lg border border-white/10 bg-[#0a0f0d] px-3 py-2" />
              </Field>
              <Field label="Condition">
                <select value={form.condition} onChange={(e) => setForm((v) => ({ ...v, condition: e.target.value as AlertItem["condition"] }))} className="w-full rounded-lg border border-white/10 bg-[#0a0f0d] px-3 py-2">
                  <option value="above">Above</option>
                  <option value="below">Below</option>
                </select>
              </Field>
              <Field label="Price">
                <input type="number" value={form.price} onChange={(e) => setForm((v) => ({ ...v, price: Number(e.target.value) }))} className="w-full rounded-lg border border-white/10 bg-[#0a0f0d] px-3 py-2" />
              </Field>
              <Field label="Channel">
                <select value={form.channel} onChange={(e) => setForm((v) => ({ ...v, channel: e.target.value as AlertItem["channel"] }))} className="w-full rounded-lg border border-white/10 bg-[#0a0f0d] px-3 py-2">
                  <option value="popup">Popup</option>
                  <option value="push">Push</option>
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                </select>
              </Field>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="rounded-lg border border-white/10 px-3 py-2">Cancel</button>
              <button onClick={onSave} className="inline-flex items-center gap-2 rounded-lg bg-[#12ff60] px-3 py-2 text-[#0a170d]"><Plus size={14} />Save</button>
            </div>
          </motion.div>
        </div>
      )}
    </LumensShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <p className="mb-1 text-sm text-[#8a9b8b]">{label}</p>
      {children}
    </label>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <motion.section
      variants={item}
      whileHover={{ y: -3, borderColor: "rgba(20,255,99,0.26)" }}
      className="rounded-3xl border border-white/10 bg-[#0f1413] p-4"
    >
      {children}
    </motion.section>
  );
}

function Timeline({ text, time }: { text: string; time: string }) {
  return (
    <motion.div whileHover={{ x: 2, borderColor: "rgba(20,255,99,0.26)" }} className="rounded-lg border border-white/10 bg-[#0d1210] p-3">
      <p>{text}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#7e8b7e]">{time}</p>
    </motion.div>
  );
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28 } },
};

function formatPrice(v: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(v);
}
