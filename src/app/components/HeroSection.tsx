import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Sun, Moon, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CartDrawer } from "./CartDrawer";
import { CheckoutModal } from "./CheckoutModal";

type Theme = "dark" | "light";

export type CardProduct = {
  id: number;
  shortTitle: string;
  price: number;
  unit: string;
};

type Card = CardProduct & {
  title: string;
  popupTitle: string;
  tagline: string;
  symptoms: string[];
  benefits: string[];
  mechanism: string;
  warning?: string;
};

type CartItem = CardProduct & { qty: number };

const cards: Card[] = [
  {
    id: 1,
    title: "качественный сон\nи концентрацию\nвнимания",
    shortTitle: "Красный мухомор",
    price: 2900,
    unit: "30 капсул · 30 дней",
    popupTitle: "качественный сон и концентрацию внимания",
    tagline: "Красный мухомор — природное успокоительное.",
    symptoms: [
      "долго не можешь уснуть",
      "крутишь одни и те же мысли по кругу",
      "не можешь сконцентрироваться на одном деле",
      "тело и голова в постоянном фоновом напряжении",
    ],
    benefits: [
      "тишину в голове",
      "фокус без усилий — проще оставаться в задаче",
      "глубокий, восстанавливающий сон",
      "расслабление в теле без вялости",
      "ощущение «здесь и сейчас»",
      "ровный эмоциональный фон",
    ],
    mechanism:
      "После сушки иботеновая кислота декарбоксилируется в мусцимол — основное активное вещество. Мусцимол взаимодействует с ГАМК-рецепторами, связанными с торможением нервной возбудимости и расслаблением. Эффект мягче и иначе устроен, чем у синтетических успокоительных.",
    warning: "Принимается в микродозах. Дозировка и форма имеют критическое значение.",
  },
  {
    id: 2,
    title: "энергию\nи креативность",
    shortTitle: "Пантерный мухомор",
    price: 3200,
    unit: "30 капсул · 30 дней",
    popupTitle: "энергию и креативность",
    tagline: "Пантерный мухомор — природный энергетик.",
    symptoms: [
      "всё время чувствуешь себя уставшим, даже после сна",
      "много думаешь — мало делаешь",
      "идеи не приходят, всё кажется одинаковым",
      "замечаешь снижение либидо",
      "быстро устаёшь от общения и количества информации",
    ],
    benefits: [
      "заряд энергии без скачков и «отходняка»",
      "выносливость — физическая и ментальная",
      "повышение либидо",
      "состояние потока и креативности: идеи легко переходят в действия",
      "лёгкость в общении и проявлении себя",
    ],
    mechanism:
      "Действующее вещество — мусцимол (образуется из иботеновой кислоты при правильной подготовке). Взаимодействует с ГАМК-рецепторами: снижает внутренний шум, высвобождает ресурс, облегчает вход в концентрацию и творческое состояние. Эффект во многом зависит от дозировки и индивидуальной реакции.",
    warning: "Принимается в микродозах. Эффекты более выражены — важна точная дозировка.",
  },
  {
    id: 3,
    title: "убрать туман\nв голове\nи улучшить память",
    shortTitle: "Ежовик гребенчатый",
    price: 2600,
    unit: "60 капсул · 60 дней",
    popupTitle: "убрать туман в голове и улучшить память",
    tagline: "Ежовик — открывает доступ к премиум версии мышления и памяти.",
    symptoms: [
      "борешься с brain fog (спутанность мыслей)",
      "быстро устаёшь от умственной нагрузки",
      "плохо запоминаешь новую информацию",
      "замечаешь рассеянность и трудности с фокусировкой",
      "испытываешь последствия выгорания и/или хронического стресса",
    ],
    benefits: [
      "ясность в голове — мысли чёткие и последовательные",
      "лёгкое усвоение новой информации",
      "расширенный доступ к знаниям и памяти",
      "более стабильное эмоциональное состояние",
      "яркие и реалистичные сны",
    ],
    mechanism:
      "Ежовик гребенчатый содержит эринацины и гериценоны — вещества, связанные со стимуляцией NGF (фактора роста нервов), который участвует в поддержке нейронов. Эффект накопительный: заметные изменения — через 2–3 месяца регулярного приёма. Один из немногих ноотропов с растущей доказательной базой.",
  },
  {
    id: 4,
    title: "восстановить ЖКТ\nи очистить кожу",
    shortTitle: "Лисички",
    price: 1900,
    unit: "60 капсул · 60 дней",
    popupTitle: "восстановить ЖКТ",
    tagline: "Лисички — природный антисептик. Снижают воспаление и восстанавливают микробиом.",
    symptoms: [
      "часто сталкиваешься со вздутием и тяжестью",
      "устаёшь бороться с тягой к сладкому",
      "чувствуешь вялость, особенно после еды",
      "понимаешь, что ЖКТ работает «не так»",
      "постоянно отекаешь",
    ],
    benefits: [
      "лёгкое, комфортное пищеварение",
      "стабильный аппетит без тяги к сладкому",
      "ровная энергия в течение дня",
      "лёгкость в теле",
      "улучшение состояния кожи, волос и ногтей",
    ],
    mechanism:
      "Лисички содержат бета-глюканы, витамины группы B, антиоксиданты и вещества, связанные с поддержкой микробиома и иммунного ответа. Бета-глюканы — пребиотическое волокно, питающее полезные бактерии кишечника.",
  },
  {
    id: 5,
    title: "не болеть\nв межсезонье",
    shortTitle: "Кордицепс военный",
    price: 2400,
    unit: "60 капсул · 60 дней",
    popupTitle: "не болеть в межсезонье",
    tagline: "Кордицепс военный — природный антивирус.",
    symptoms: [
      "часто подхватываешь простуды",
      "долго восстанавливаешься после болезни",
      "чувствуешь, что ресурс на нуле",
      "постоянная фоновая слабость",
      "плохо переносишь нагрузки",
    ],
    benefits: [
      "поддержка иммунитета в сезон простуд",
      "больше энергии и внутреннего ресурса",
      "рост выносливости",
      "быстрое восстановление после болезни и нагрузок",
    ],
    mechanism:
      "Кордицепс содержит кордицепин — вещество, связанное с энергетическим обменом и работой митохондрий, иммунной регуляцией и снижением воспаления. Поддерживает выносливость на клеточном уровне.",
  },
  {
    id: 6,
    title: "отключить\nвнутреннего\nконтролёра",
    shortTitle: "Рейши",
    price: 2200,
    unit: "60 капсул · 60 дней",
    popupTitle: "отключить внутреннего контролёра",
    tagline: "Рейши называют «женский гриб» — помогает выйти в иньскую энергию.",
    symptoms: [
      "не умеешь расслабляться, даже дома",
      "постоянно держишь всё под контролем",
      "живёшь в режиме «боевой готовности»",
      "быстро эмоционально истощаешься",
    ],
    benefits: [
      "снижение тревоги и фонового напряжения",
      "эмоциональная устойчивость",
      "ощущение покоя и заземлённости",
      "глубокое расслабление",
      "более качественный, восстанавливающий сон",
    ],
    mechanism:
      "Рейши — адаптоген с хорошей доказательной базой. Основные активные вещества — тритерпены, бета-глюканы и полисахариды. Связаны с поддержкой нервной системы, иммунитета и процессов восстановления. Помогает нервной системе выходить из хронического стресс-режима.",
  },
];

const themes = {
  dark: {
    bg: "#0c0c0b",
    bgCard: "#0f0f0e",
    bgCardHover: "#141412",
    bgMechanism: "#0c0c0b",
    border: "#1e1e18",
    borderHover: "#2e2e26",
    glow: "rgba(61,90,62,0.08)",
    eyebrow: "#6a6a5a",
    headline: "#f0ede6",
    sub: "#4a4a3c",
    cardText: "#c8c4ba",
    cardTextHover: "#e8e4dc",
    accent: "#4a7c4e",
    accentDot: "#4a7c4e",
    symptomText: "#7a7a6a",
    benefitText: "#c8c4ba",
    taglineText: "#e8e4dc",
    mechanismLabel: "#4a4a3c",
    mechanismText: "#6a6a5a",
    warningText: "#7a6a3a",
    overlayBg: "rgba(0,0,0,0.82)",
    dialogBg: "#0f0f0e",
    dialogBorder: "#242420",
    toggleBg: "#1a1a16",
    toggleBorder: "#2a2a22",
    toggleIcon: "#8a8a72",
  },
  light: {
    bg: "#faf6ef",
    bgCard: "#f5f0e6",
    bgCardHover: "#ede7d8",
    bgMechanism: "#ede8dc",
    border: "#ddd6c8",
    borderHover: "#c8bfad",
    glow: "rgba(120,90,50,0.06)",
    eyebrow: "#a89880",
    headline: "#1e1a14",
    sub: "#a89880",
    cardText: "#4a3f30",
    cardTextHover: "#1e1a14",
    accent: "#6b8f4e",
    accentDot: "#6b8f4e",
    symptomText: "#7a6e5c",
    benefitText: "#2e2618",
    taglineText: "#1e1a14",
    mechanismLabel: "#a89880",
    mechanismText: "#7a6e5c",
    warningText: "#9a7a38",
    overlayBg: "rgba(30,20,10,0.55)",
    dialogBg: "#faf6ef",
    dialogBorder: "#d8d0c0",
    toggleBg: "#ede8dc",
    toggleBorder: "#d4ccbc",
    toggleIcon: "#7a6e5c",
  },
};

const allProducts: CardProduct[] = cards.map(({ id, shortTitle, price, unit }) => ({
  id,
  shortTitle,
  price,
  unit,
}));

export function HeroSection() {
  const [theme, setTheme] = useState<Theme>("light");
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const t = themes[theme];

  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const isInCart = (id: number) => cartItems.some((i) => i.id === id);

  function addToCart(product: CardProduct) {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { ...product, qty: 1 }];
    });
    setCartOpen(true);
    setActiveCard(null);
  }

  function increment(id: number) {
    setCartItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)));
  }

  function decrement(id: number) {
    setCartItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    );
  }

  function remove(id: number) {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-6 py-20 transition-colors duration-500"
      style={{ background: t.bg }}
    >
      {/* Grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: "200px 200px",
        }}
      />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full blur-[140px] transition-colors duration-500"
        style={{ background: t.glow }}
      />

      {/* Top bar */}
      <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
        {/* Theme toggle */}
        <motion.button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="flex items-center gap-2 px-3 py-2 transition-colors duration-300 cursor-pointer"
          style={{
            background: t.toggleBg,
            border: `1px solid ${t.toggleBorder}`,
            borderRadius: 2,
            color: t.toggleIcon,
          }}
          whileTap={{ scale: 0.95 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={theme}
              initial={{ opacity: 0, rotate: -20, scale: 0.7 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 20, scale: 0.7 }}
              transition={{ duration: 0.2 }}
              className="flex items-center"
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            </motion.span>
          </AnimatePresence>
          <span
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 300,
              fontSize: "11px",
              letterSpacing: "0.08em",
            }}
          >
            {theme === "dark" ? "светлая" : "тёмная"}
          </span>
        </motion.button>

        {/* Cart button */}
        <motion.button
          onClick={() => setCartOpen(true)}
          className="relative flex items-center gap-2 px-3 py-2 transition-colors duration-300 cursor-pointer"
          style={{
            background: t.toggleBg,
            border: `1px solid ${t.toggleBorder}`,
            borderRadius: 2,
            color: t.toggleIcon,
          }}
          whileTap={{ scale: 0.95 }}
        >
          <ShoppingBag size={14} />
          <AnimatePresence>
            {cartCount > 0 && (
              <motion.span
                key="badge"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -top-1.5 -right-1.5 flex items-center justify-center w-4 h-4 rounded-full text-[9px] text-white"
                style={{ background: t.accent, fontFamily: "'Inter', sans-serif", fontWeight: 500 }}
              >
                {cartCount}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Eyebrow */}
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="mb-4 tracking-[0.3em] uppercase text-[10px] transition-colors duration-500"
        style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, color: t.eyebrow }}
      >
        биоактивные комплексы
      </motion.p>

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="mb-2 text-center transition-colors duration-500"
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontWeight: 300,
          fontSize: "clamp(3rem, 6vw, 5.5rem)",
          lineHeight: 1.05,
          letterSpacing: "-0.01em",
          color: t.headline,
        }}
      >
        я хочу…
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.22 }}
        className="mb-14 text-[12px] tracking-wide transition-colors duration-500"
        style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, color: t.sub }}
      >
        выберите свой запрос
      </motion.p>

      {/* Grid */}
      <div
        className="grid grid-cols-2 lg:grid-cols-3 gap-px max-w-4xl w-full overflow-hidden transition-colors duration-500"
        style={{ border: `1px solid ${t.border}`, borderRadius: 2 }}
      >
        {cards.map((card, i) => (
          <motion.button
            key={card.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 + i * 0.06 }}
            onClick={() => setActiveCard(card)}
            className="group relative text-left p-5 sm:p-8 cursor-pointer overflow-hidden transition-colors duration-300"
            style={{
              minHeight: 160,
              background: t.bgCard,
              border: `1px solid ${t.border}`,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = t.bgCardHover;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = t.bgCard;
            }}
          >
            <span
              className="absolute left-0 top-0 bottom-0 w-[2px] scale-y-0 group-hover:scale-y-100 origin-top transition-transform duration-400"
              style={{ background: t.accent }}
            />

            {/* In-cart indicator */}
            {isInCart(card.id) && (
              <span
                className="absolute top-3 right-3 text-[9px] tracking-wider uppercase px-2 py-0.5"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  color: t.accent,
                  border: `1px solid ${t.accent}`,
                  borderRadius: 2,
                  opacity: 0.8,
                }}
              >
                в корзине
              </span>
            )}

            <p
              className="whitespace-pre-line mb-4 transition-colors duration-300"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 400,
                fontSize: "clamp(0.95rem, 1.8vw, 1.2rem)",
                lineHeight: 1.45,
                color: t.cardText,
              }}
            >
              {card.title}
            </p>

            <span
              className="text-[10px] tracking-[0.15em] uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ fontFamily: "'Inter', sans-serif", fontWeight: 400, color: t.accent }}
            >
              подробнее →
            </span>
          </motion.button>
        ))}
      </div>

      {/* Product popup */}
      <Dialog.Root open={!!activeCard} onOpenChange={(open) => !open && setActiveCard(null)}>
        <AnimatePresence>
          {activeCard && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  key="overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 z-50 backdrop-blur-sm"
                  style={{ background: t.overlayBg }}
                />
              </Dialog.Overlay>

              <Dialog.Content asChild>
                <motion.div
                  key="dialog"
                  initial={{ opacity: 0, y: 24, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.98 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[calc(100vw-2rem)] max-w-xl max-h-[85vh] overflow-y-auto shadow-2xl focus:outline-none transition-colors duration-500"
                  style={{
                    background: t.dialogBg,
                    border: `1px solid ${t.dialogBorder}`,
                    borderRadius: 2,
                  }}
                >
                  <Dialog.Close
                    className="sticky top-4 float-right mr-5 mt-4 z-10 cursor-pointer transition-opacity hover:opacity-60"
                    style={{ color: t.mechanismLabel }}
                  >
                    <X size={16} />
                  </Dialog.Close>

                  <div className="px-7 sm:px-10 pt-10 pb-10 clear-both">
                    <Dialog.Title
                      className="mb-8 pr-6 transition-colors duration-500"
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        fontWeight: 300,
                        fontSize: "clamp(1.5rem, 3vw, 2.1rem)",
                        lineHeight: 1.2,
                        color: t.headline,
                      }}
                    >
                      {activeCard.popupTitle}
                    </Dialog.Title>

                    {/* Если ты */}
                    <div className="mb-7">
                      <p
                        className="mb-3 tracking-[0.2em] uppercase text-[10px]"
                        style={{ fontFamily: "'Inter', sans-serif", color: t.mechanismLabel }}
                      >
                        Если ты
                      </p>
                      <ul className="space-y-2">
                        {activeCard.symptoms.map((s) => (
                          <li key={s} className="flex items-start gap-3">
                            <span
                              className="mt-[7px] shrink-0 w-[3px] h-[3px] rounded-full"
                              style={{ background: t.accentDot, opacity: 0.6 }}
                            />
                            <span
                              style={{
                                fontFamily: "'Inter', sans-serif",
                                fontWeight: 300,
                                fontSize: "0.875rem",
                                lineHeight: 1.65,
                                color: t.symptomText,
                              }}
                            >
                              {s}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* То получишь */}
                    <div className="mb-7">
                      <p
                        className="mb-3 tracking-[0.2em] uppercase text-[10px]"
                        style={{ fontFamily: "'Inter', sans-serif", color: t.mechanismLabel }}
                      >
                        То получишь
                      </p>
                      <ul className="space-y-2">
                        {activeCard.benefits.map((b) => (
                          <li key={b} className="flex items-start gap-3">
                            <span
                              className="mt-[7px] shrink-0 w-[3px] h-[3px] rounded-full"
                              style={{ background: t.accentDot }}
                            />
                            <span
                              style={{
                                fontFamily: "'Inter', sans-serif",
                                fontWeight: 300,
                                fontSize: "0.875rem",
                                lineHeight: 1.65,
                                color: t.benefitText,
                              }}
                            >
                              {b}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="my-7" style={{ borderTop: `1px solid ${t.border}` }} />

                    {/* Tagline */}
                    <p
                      className="mb-5 italic"
                      style={{
                        fontFamily: "'Cormorant Garamond', serif",
                        fontWeight: 400,
                        fontSize: "clamp(1rem, 2vw, 1.15rem)",
                        lineHeight: 1.5,
                        color: t.taglineText,
                      }}
                    >
                      {activeCard.tagline}
                    </p>

                    {/* Mechanism */}
                    <div
                      className="p-5 mb-7"
                      style={{
                        background: t.bgMechanism,
                        border: `1px solid ${t.border}`,
                        borderRadius: 1,
                      }}
                    >
                      <p
                        className="mb-2 tracking-[0.2em] uppercase text-[9px]"
                        style={{ fontFamily: "'Inter', sans-serif", color: t.mechanismLabel }}
                      >
                        Как это работает
                      </p>
                      <p
                        style={{
                          fontFamily: "'Inter', sans-serif",
                          fontWeight: 300,
                          fontSize: "0.82rem",
                          lineHeight: 1.8,
                          color: t.mechanismText,
                        }}
                      >
                        {activeCard.mechanism}
                      </p>
                    </div>

                    {activeCard.warning && (
                      <p
                        className="mb-7 flex items-start gap-2"
                        style={{
                          fontFamily: "'Inter', sans-serif",
                          fontWeight: 300,
                          fontSize: "0.78rem",
                          lineHeight: 1.6,
                          color: t.warningText,
                        }}
                      >
                        <span>⚠</span>
                        {activeCard.warning}
                      </p>
                    )}

                    {/* Order button */}
                    <div
                      className="flex items-center justify-between gap-4 pt-5"
                      style={{ borderTop: `1px solid ${t.border}` }}
                    >
                      <div>
                        <p
                          style={{
                            fontFamily: "'Cormorant Garamond', serif",
                            fontWeight: 400,
                            fontSize: "1.4rem",
                            color: t.headline,
                          }}
                        >
                          {activeCard.price.toLocaleString("ru")} ₽
                        </p>
                        <p
                          style={{
                            fontFamily: "'Inter', sans-serif",
                            fontWeight: 300,
                            fontSize: "0.72rem",
                            color: t.mechanismLabel,
                          }}
                        >
                          {activeCard.unit}
                        </p>
                      </div>

                      <button
                        onClick={() => addToCart(activeCard)}
                        className="px-7 py-3 cursor-pointer transition-opacity hover:opacity-80 shrink-0"
                        style={{
                          background: isInCart(activeCard.id) ? "transparent" : t.accent,
                          border: `1px solid ${t.accent}`,
                          borderRadius: 2,
                          fontFamily: "'Inter', sans-serif",
                          fontWeight: 400,
                          fontSize: "0.82rem",
                          letterSpacing: "0.08em",
                          color: isInCart(activeCard.id) ? t.accent : "#fff",
                        }}
                      >
                        {isInCart(activeCard.id) ? "Добавить ещё" : "Заказать"}
                      </button>
                    </div>
                  </div>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>

      {/* Cart drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        allProducts={allProducts}
        onAdd={addToCart}
        onIncrement={increment}
        onDecrement={decrement}
        onRemove={remove}
        onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }}
        t={t}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cartItems={cartItems}
        total={cartItems.reduce((s, i) => s + i.price * i.qty, 0)}
        t={t}
        theme={theme}
        onSuccess={() => setCartItems([])}
      />
    </section>
  );
}
