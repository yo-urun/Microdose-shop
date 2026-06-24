import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  X, Copy, Check, ChevronRight, ChevronLeft,
  Wallet, Banknote, CircleCheck, Plus, Trash2,
  Phone, Mail, Send, MessageCircle, Instagram, AtSign,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { LocationPicker } from "./LocationPicker";

type ThemeColors = {
  bg: string;
  bgCard: string;
  bgCardHover: string;
  bgMechanism: string;
  border: string;
  headline: string;
  cardText: string;
  mechanismLabel: string;
  mechanismText: string;
  accent: string;
  symptomText: string;
  toggleBg: string;
  toggleBorder: string;
  toggleIcon: string;
  overlayBg: string;
  dialogBg: string;
  dialogBorder: string;
  warningText: string;
};

type CartItem = {
  id: number;
  shortTitle: string;
  price: number;
  unit: string;
  qty: number;
};

type Props = {
  open: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  total: number;
  t: ThemeColors;
  theme: "dark" | "light";
  onSuccess: () => void;
};

type PaymentMethod = "cash" | "crypto";
type CryptoNetwork = "TON" | "USDT_TRC20" | "BTC" | "ETH";

type ContactType = "phone" | "telegram" | "whatsapp" | "email" | "instagram" | "vk";
type ContactEntry = { type: ContactType; value: string };

const CONTACT_TYPES: { key: ContactType; label: string; icon: React.ReactNode; placeholder: string }[] = [
  { key: "phone",     label: "Телефон",   icon: <Phone size={13} />,        placeholder: "+7 900 000 00 00" },
  { key: "telegram",  label: "Telegram",  icon: <Send size={13} />,         placeholder: "@username" },
  { key: "whatsapp",  label: "WhatsApp",  icon: <MessageCircle size={13} />, placeholder: "+7 900 000 00 00" },
  { key: "email",     label: "E-mail",    icon: <Mail size={13} />,         placeholder: "email@example.com" },
  { key: "instagram", label: "Instagram", icon: <Instagram size={13} />,    placeholder: "@username" },
  { key: "vk",        label: "VK",        icon: <AtSign size={13} />,       placeholder: "vk.com/id" },
];

const CRYPTO_WALLETS: Record<CryptoNetwork, { address: string; rate: number; symbol: string; label: string }> = {
  TON:        { address: "UQB3pTW-VBVhMGF7rFOqxlO6EXfMRiRiRiRiABCDEFGHIJKL", rate: 0.18,    symbol: "TON",  label: "TON" },
  USDT_TRC20: { address: "TRx7NHqjeKQxGTCi8q8ZY4pL5vvvvvvvvvvvvvvvvvvvvvvv",  rate: 0.011,   symbol: "USDT", label: "USDT TRC-20" },
  BTC:        { address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",         rate: 0.000011,symbol: "BTC",  label: "Bitcoin" },
  ETH:        { address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",          rate: 0.0033,  symbol: "ETH",  label: "Ethereum" },
};

const STEPS = ["доставка", "оплата", "готово"];

type FormData = {
  contacts: ContactEntry[];
  coords: [number, number] | null;
  address: string;
  apartment: string;
  comment: string;
};

export function CheckoutModal({ open, onClose, cartItems, total, t, theme, onSuccess }: Props) {
  const [step, setStep] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [cryptoNet, setCryptoNet] = useState<CryptoNetwork>("TON");
  const [copied, setCopied] = useState(false);
  const [contactType, setContactType] = useState<ContactType>("phone");
  const [form, setForm] = useState<FormData>({
    contacts: [{ type: "phone", value: "" }],
    coords: null,
    address: "",
    apartment: "",
    comment: "",
  });
  const [errors, setErrors] = useState<{ contact?: string; location?: string }>({});

  function handleClose() {
    onClose();
    setTimeout(() => {
      setStep(0);
      setPaymentMethod("cash");
      setCryptoNet("TON");
      setCopied(false);
      setForm({ contacts: [{ type: "phone", value: "" }], coords: null, address: "", apartment: "", comment: "" });
      setErrors({});
    }, 350);
  }

  function validate(): boolean {
    const e: typeof errors = {};
    const hasContact = form.contacts.some((c) => c.value.trim());
    if (!hasContact) e.contact = "Добавьте хотя бы один контакт";
    if (!form.coords) e.location = "Укажите точку доставки на карте";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (step === 0 && !validate()) return;
    if (step === 1) {
      setStep(2);
      onSuccess();
      return;
    }
    setStep((s) => s + 1);
  }

  function addContact() {
    setForm((f) => ({ ...f, contacts: [...f.contacts, { type: contactType, value: "" }] }));
  }

  function removeContact(i: number) {
    setForm((f) => ({ ...f, contacts: f.contacts.filter((_, idx) => idx !== i) }));
  }

  function updateContact(i: number, value: string) {
    setForm((f) => ({
      ...f,
      contacts: f.contacts.map((c, idx) => (idx === i ? { ...c, value } : c)),
    }));
  }

  function updateContactType(i: number, type: ContactType) {
    setForm((f) => ({
      ...f,
      contacts: f.contacts.map((c, idx) => (idx === i ? { ...c, type } : c)),
    }));
  }

  function copyAddress() {
    navigator.clipboard.writeText(CRYPTO_WALLETS[cryptoNet].address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const crypto = CRYPTO_WALLETS[cryptoNet];
  const cryptoAmount = (total * crypto.rate).toFixed(
    crypto.symbol === "BTC" ? 6 : crypto.symbol === "ETH" ? 4 : 2
  );

  const inputBase: React.CSSProperties = {
    fontFamily: "'Inter', sans-serif",
    fontWeight: 300,
    fontSize: "0.875rem",
    color: t.headline,
    background: t.bgMechanism,
    border: `1px solid ${t.border}`,
    borderRadius: 2,
    outline: "none",
    width: "100%",
    padding: "10px 12px",
    caretColor: t.accent,
  };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && handleClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                key="co-overlay"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[60] backdrop-blur-sm"
                style={{ background: t.overlayBg }}
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <motion.div
                key="co-dialog"
                initial={{ opacity: 0, y: 28, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.97 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[61] w-[calc(100vw-2rem)] max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl focus:outline-none"
                style={{ background: t.dialogBg, border: `1px solid ${t.dialogBorder}`, borderRadius: 2 }}
              >
                {/* Header */}
                <div
                  className="sticky top-0 z-10 flex items-center justify-between px-7 pt-6 pb-4"
                  style={{ background: t.dialogBg }}
                >
                  <div className="flex items-center gap-2">
                    {step > 0 && step < 2 && (
                      <button onClick={() => setStep((s) => s - 1)}
                        className="cursor-pointer transition-opacity hover:opacity-60"
                        style={{ color: t.mechanismLabel }}>
                        <ChevronLeft size={16} />
                      </button>
                    )}
                    <Dialog.Title style={{
                      fontFamily: "'Cormorant Garamond', serif", fontWeight: 300,
                      fontSize: "1.4rem", color: t.headline,
                    }}>
                      Оформление заказа
                    </Dialog.Title>
                  </div>
                  <button onClick={handleClose} className="cursor-pointer transition-opacity hover:opacity-60"
                    style={{ color: t.mechanismLabel }}>
                    <X size={16} />
                  </button>
                </div>

                {/* Step indicator */}
                <div className="flex items-center px-7 mb-6">
                  {STEPS.map((label, i) => (
                    <div key={label} className="flex items-center">
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] transition-colors duration-300"
                          style={{ background: i <= step ? t.accent : t.border, color: i <= step ? "#fff" : t.mechanismLabel, fontFamily: "'Inter', sans-serif" }}>
                          {i < step ? <Check size={10} /> : i + 1}
                        </div>
                        <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "9px",
                          letterSpacing: "0.12em", textTransform: "uppercase",
                          color: i <= step ? t.accent : t.mechanismLabel }}>
                          {label}
                        </span>
                      </div>
                      {i < STEPS.length - 1 && (
                        <div className="w-12 h-px mb-4 mx-1 transition-colors duration-300"
                          style={{ background: i < step ? t.accent : t.border }} />
                      )}
                    </div>
                  ))}
                </div>

                <div className="px-7 pb-8">
                  <AnimatePresence mode="wait">

                    {/* ── Step 0: Location + Contacts ── */}
                    {step === 0 && (
                      <motion.div key="step0"
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}
                        className="flex flex-col gap-6">

                        {/* Map */}
                        <div>
                          <SectionLabel label="Точка доставки" t={t} />
                          <LocationPicker
                            address={form.address}
                            coords={form.coords}
                            onPick={(coords, address) => {
                              setForm((f) => ({ ...f, coords, address }));
                              setErrors((e) => ({ ...e, location: undefined }));
                            }}
                            t={t}
                            theme={theme}
                          />

                          {/* Apartment field */}
                          <div className="mt-2">
                            <input
                              placeholder="Квартира / офис / подъезд (необязательно)"
                              value={form.apartment}
                              onChange={(e) => setForm((f) => ({ ...f, apartment: e.target.value }))}
                              style={inputBase}
                            />
                          </div>
                          {errors.location && (
                            <p className="mt-1" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.72rem", color: "#c0392b" }}>
                              {errors.location}
                            </p>
                          )}
                        </div>

                        {/* Contacts */}
                        <div>
                          <SectionLabel label="Контакт для связи" t={t} />
                          <div className="flex flex-col gap-2">
                            <AnimatePresence initial={false}>
                              {form.contacts.map((c, i) => {
                                const meta = CONTACT_TYPES.find((ct) => ct.key === c.type)!;
                                return (
                                  <motion.div key={i}
                                    layout
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.18 }}
                                    className="flex items-center gap-2">

                                    {/* Type selector */}
                                    <div className="relative">
                                      <select
                                        value={c.type}
                                        onChange={(e) => updateContactType(i, e.target.value as ContactType)}
                                        className="appearance-none cursor-pointer"
                                        style={{
                                          fontFamily: "'Inter', sans-serif", fontWeight: 300,
                                          fontSize: "0.78rem", color: t.headline,
                                          background: t.bgMechanism,
                                          border: `1px solid ${t.border}`,
                                          borderRadius: 2, padding: "10px 28px 10px 10px",
                                          outline: "none",
                                        }}
                                      >
                                        {CONTACT_TYPES.map((ct) => (
                                          <option key={ct.key} value={ct.key}>{ct.label}</option>
                                        ))}
                                      </select>
                                      {/* Icon badge */}
                                      <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                                        style={{ color: t.accent }}>
                                        {meta.icon}
                                      </span>
                                    </div>

                                    {/* Value input */}
                                    <input
                                      placeholder={meta.placeholder}
                                      value={c.value}
                                      onChange={(e) => updateContact(i, e.target.value)}
                                      className="flex-1"
                                      style={inputBase}
                                    />

                                    {/* Remove */}
                                    {form.contacts.length > 1 && (
                                      <button onClick={() => removeContact(i)}
                                        className="shrink-0 cursor-pointer transition-opacity hover:opacity-60"
                                        style={{ color: t.mechanismLabel }}>
                                        <Trash2 size={13} />
                                      </button>
                                    )}
                                  </motion.div>
                                );
                              })}
                            </AnimatePresence>

                            {/* Add contact */}
                            <button onClick={addContact}
                              className="flex items-center gap-2 px-3 py-2 mt-1 cursor-pointer transition-opacity hover:opacity-70 self-start"
                              style={{
                                fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.78rem",
                                letterSpacing: "0.06em", color: t.accent,
                                border: `1px dashed ${t.accent}`, borderRadius: 2, opacity: 0.8,
                              }}>
                              <Plus size={12} />
                              Добавить способ связи
                            </button>
                          </div>
                          {errors.contact && (
                            <p className="mt-1" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.72rem", color: "#c0392b" }}>
                              {errors.contact}
                            </p>
                          )}
                        </div>

                        {/* Comment */}
                        <div>
                          <SectionLabel label="Комментарий (необязательно)" t={t} />
                          <textarea
                            placeholder="Уточнения по доставке, время, код домофона…"
                            value={form.comment}
                            onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                            rows={2}
                            style={{ ...inputBase, resize: "none" }}
                          />
                        </div>
                      </motion.div>
                    )}

                    {/* ── Step 1: Payment ── */}
                    {step === 1 && (
                      <motion.div key="step1"
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}>

                        <SectionLabel label="Способ оплаты" t={t} />

                        <div className="grid grid-cols-2 gap-2 mb-6">
                          {[
                            { key: "cash" as PaymentMethod,   icon: <Banknote size={15} />,  label: "Наличными",    sub: "при получении" },
                            { key: "crypto" as PaymentMethod, icon: <Wallet size={15} />,    label: "Криптовалюта", sub: "USDT, TON, BTC, ETH" },
                          ].map((m) => (
                            <button key={m.key} onClick={() => setPaymentMethod(m.key)}
                              className="flex flex-col items-start gap-1 p-4 cursor-pointer transition-all duration-200"
                              style={{
                                background: paymentMethod === m.key ? "transparent" : t.bgCard,
                                border: `1px solid ${paymentMethod === m.key ? t.accent : t.border}`,
                                borderRadius: 2,
                                color: paymentMethod === m.key ? t.accent : t.mechanismLabel,
                              }}>
                              {m.icon}
                              <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: "0.875rem",
                                color: paymentMethod === m.key ? t.headline : t.cardText }}>{m.label}</span>
                              <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.72rem",
                                color: t.mechanismLabel }}>{m.sub}</span>
                            </button>
                          ))}
                        </div>

                        <AnimatePresence mode="wait">
                          {paymentMethod === "cash" && (
                            <motion.div key="cash"
                              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}
                              className="p-5" style={{ background: t.bgMechanism, border: `1px solid ${t.border}`, borderRadius: 2 }}>
                              <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.875rem",
                                lineHeight: 1.7, color: t.cardText }}>
                                Оплата производится наличными курьеру при получении заказа. Пожалуйста, подготовьте точную сумму.
                              </p>
                              <p className="mt-3" style={{ fontFamily: "'Cormorant Garamond', serif",
                                fontWeight: 400, fontSize: "1.5rem", color: t.headline }}>
                                {total.toLocaleString("ru")} ₽
                              </p>
                            </motion.div>
                          )}

                          {paymentMethod === "crypto" && (
                            <motion.div key="crypto"
                              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                              <div className="flex gap-1 mb-4 flex-wrap">
                                {(Object.keys(CRYPTO_WALLETS) as CryptoNetwork[]).map((net) => (
                                  <button key={net} onClick={() => setCryptoNet(net)}
                                    className="px-3 py-1.5 cursor-pointer transition-all duration-200"
                                    style={{
                                      fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.75rem",
                                      letterSpacing: "0.05em", borderRadius: 2,
                                      background: cryptoNet === net ? t.accent : t.bgCard,
                                      border: `1px solid ${cryptoNet === net ? t.accent : t.border}`,
                                      color: cryptoNet === net ? "#fff" : t.mechanismLabel,
                                    }}>
                                    {CRYPTO_WALLETS[net].label}
                                  </button>
                                ))}
                              </div>

                              <div className="p-5" style={{ background: t.bgMechanism, border: `1px solid ${t.border}`, borderRadius: 2 }}>
                                <p className="mb-2" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300,
                                  fontSize: "0.72rem", letterSpacing: "0.15em", textTransform: "uppercase", color: t.mechanismLabel }}>
                                  Адрес кошелька {crypto.label}
                                </p>
                                <div className="flex items-start gap-2 mb-4">
                                  <p className="flex-1 break-all" style={{ fontFamily: "'Inter', sans-serif",
                                    fontWeight: 300, fontSize: "0.72rem", lineHeight: 1.6, color: t.cardText }}>
                                    {crypto.address}
                                  </p>
                                  <button onClick={copyAddress}
                                    className="shrink-0 flex items-center gap-1.5 px-2 py-1.5 cursor-pointer transition-all"
                                    style={{ border: `1px solid ${copied ? t.accent : t.border}`, borderRadius: 2,
                                      color: copied ? t.accent : t.mechanismLabel, fontFamily: "'Inter', sans-serif", fontSize: "0.72rem" }}>
                                    {copied ? <Check size={11} /> : <Copy size={11} />}
                                    {copied ? "Скопировано" : "Копировать"}
                                  </button>
                                </div>
                                <div className="pt-4" style={{ borderTop: `1px solid ${t.border}` }}>
                                  <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.72rem",
                                    color: t.mechanismLabel, marginBottom: 4 }}>Сумма к оплате</p>
                                  <p style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 400,
                                    fontSize: "1.5rem", color: t.headline }}>
                                    {cryptoAmount} {crypto.symbol}
                                  </p>
                                  <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.72rem",
                                    color: t.mechanismLabel, marginTop: 2 }}>
                                    ≈ {total.toLocaleString("ru")} ₽
                                  </p>
                                </div>
                              </div>

                              <p className="mt-3 flex items-start gap-1.5" style={{ fontFamily: "'Inter', sans-serif",
                                fontWeight: 300, fontSize: "0.75rem", lineHeight: 1.6, color: t.mechanismLabel }}>
                                <span>⚠</span>
                                После оплаты пришлите скриншот транзакции для подтверждения заказа.
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}

                    {/* ── Step 2: Success ── */}
                    {step === 2 && (
                      <motion.div key="step2"
                        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                        className="flex flex-col items-center text-center py-4 gap-5">

                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}>
                          <CircleCheck size={48} style={{ color: t.accent }} />
                        </motion.div>

                        <div>
                          <p style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 300,
                            fontSize: "1.8rem", lineHeight: 1.2, color: t.headline, marginBottom: 8 }}>
                            Заказ оформлен
                          </p>
                          <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300,
                            fontSize: "0.875rem", lineHeight: 1.7, color: t.mechanismLabel, maxWidth: 300 }}>
                            Мы свяжемся с вами в ближайшее время для подтверждения.
                          </p>
                        </div>

                        <div className="w-full p-5 text-left"
                          style={{ background: t.bgMechanism, border: `1px solid ${t.border}`, borderRadius: 2 }}>
                          <p className="mb-3" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300,
                            fontSize: "0.72rem", letterSpacing: "0.15em", textTransform: "uppercase", color: t.mechanismLabel }}>
                            Ваш заказ
                          </p>
                          {cartItems.map((item) => (
                            <div key={item.id} className="flex justify-between items-center mb-2">
                              <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.82rem", color: t.cardText }}>
                                {item.shortTitle} × {item.qty}
                              </span>
                              <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 400, fontSize: "0.82rem", color: t.headline }}>
                                {(item.price * item.qty).toLocaleString("ru")} ₽
                              </span>
                            </div>
                          ))}
                          <div className="mt-3 pt-3 flex justify-between" style={{ borderTop: `1px solid ${t.border}` }}>
                            <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.82rem", color: t.mechanismLabel }}>Итого</span>
                            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 400, fontSize: "1.2rem", color: t.headline }}>
                              {total.toLocaleString("ru")} ₽
                            </span>
                          </div>
                        </div>

                        {form.address && (
                          <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.75rem", color: t.mechanismLabel }}>
                            Доставка: {form.address}{form.apartment ? `, ${form.apartment}` : ""}
                          </p>
                        )}

                        <button onClick={handleClose}
                          className="mt-2 px-8 py-3 cursor-pointer transition-opacity hover:opacity-80"
                          style={{ background: t.accent, borderRadius: 2, fontFamily: "'Inter', sans-serif",
                            fontWeight: 400, fontSize: "0.82rem", letterSpacing: "0.08em", color: "#fff" }}>
                          Закрыть
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Footer CTA */}
                  {step < 2 && (
                    <div className="mt-7 flex items-center justify-between gap-4">
                      <div>
                        <p style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 400, fontSize: "1.3rem", color: t.headline }}>
                          {total.toLocaleString("ru")} ₽
                        </p>
                        <p style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.7rem", color: t.mechanismLabel }}>
                          {cartItems.reduce((s, i) => s + i.qty, 0)} позиц.
                        </p>
                      </div>
                      <button onClick={handleNext}
                        className="flex items-center gap-2 px-7 py-3 cursor-pointer transition-opacity hover:opacity-80"
                        style={{ background: t.accent, borderRadius: 2, fontFamily: "'Inter', sans-serif",
                          fontWeight: 400, fontSize: "0.82rem", letterSpacing: "0.08em", color: "#fff" }}>
                        {step === 1 ? "Подтвердить заказ" : "Далее"}
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function SectionLabel({ label, t }: { label: string; t: ThemeColors }) {
  return (
    <p className="mb-3" style={{
      fontFamily: "'Inter', sans-serif", fontWeight: 300, fontSize: "0.72rem",
      letterSpacing: "0.18em", textTransform: "uppercase", color: t.mechanismLabel,
    }}>
      {label}
    </p>
  );
}
