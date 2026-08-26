import { useState, type FormEvent } from "react";
import {
  LineChart,
  Target,
  Zap,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  TrendingDown,
  Sparkles,
  MousePointerClick,
  BarChart3,
  Bot,
} from "lucide-react";
import { Reveal } from "./reveal";
import { cn } from "@/lib/utils";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { sendLead, sendLeadEmail } from "@/lib/lead.functions";

const platforms = [
  { id: "direct", name: "Яндекс.Директ", sub: "Поиск, РСЯ, Мастер Кампаний, Товарная галерея" },
  { id: "google", name: "Google Ads", sub: "Search, Display, Performance Max, YouTube" },
  { id: "all", name: "Яндекс + Google", sub: "Максимальный охват целевого спроса 360°" },
];

const features = [
  {
    icon: Target,
    title: "Горячий целевой спрос",
    desc: "Показываем рекламу только тем пользователям, которые прямо сейчас ищут ваши товары или услуги в Поиске.",
  },
  {
    icon: ShieldCheck,
    title: "Защита от слива бюджета",
    desc: "Глубокая проработка минус-слов, чистка мусорных площадок РСЯ и отсечение нецелевых кликов.",
  },
  {
    icon: TrendingDown,
    title: "Снижение CPL до 45%",
    desc: "A/B-тестирование заголовков, автостратегии на основе конверсий и жесткий контроль стоимости целевого лида.",
  },
  {
    icon: BarChart3,
    title: "Сквозная аналитика 24/7",
    desc: "Настройка Яндекс.Метрики, Google Analytics, целей и коллтрекинга. Отчёты по выручке и окупаемости (ROMI).",
  },
];

const packages = [
  {
    id: "start",
    name: "Быстрый Старт",
    badge: "Для малого бизнеса",
    hook: "Лёгкий вход, первые заявки быстро",
    term: "Запуск за 3-4 дня",
    desc: "Идеально для тестирования ниши и быстрого получения первых клиентов из Яндекс.Директ.",
    bullets: [
      "Сбор семантического ядра (до 1 500 ключей)",
      "Настройка Поиска и РСЯ / Мастера Кампаний",
      "Установка и настройка Яндекс Метрики + цели",
      "Еженедельный контроль и минус-слова",
      "Отчёт по конверсиям и стоимости лида",
    ],
  },
  {
    id: "pro",
    name: "Максимум Продаж",
    badge: "Хит продаж",
    featured: true,
    hook: "Баланс охвата и стоимости заявки",
    term: "Запуск за 5 дней",
    desc: "Комплексная настройка Яндекс + Google с автоматической оптимизацией конверсий.",
    bullets: [
      "Полный сбор семантики (до 10 000 ключей)",
      "Яндекс.Директ + Google Ads (Performance Max)",
      "Ретаргетинг и гиперохват целевой аудитории",
      "Подключение коллтрекинга и сквозной аналитики",
      "Еженедельная оптимизация CPL и A/B-тесты",
      "Персональный вебинар-отчёт каждые 14 дней",
    ],
  },
  {
    id: "leader",
    name: "Лидер Ниши",
    badge: "Масштабирование",
    hook: "Ставка на максимальный захват рынка",
    term: "Индивидуальный спринт",
    desc: "Максимальный захват доли рынка, работа с высокими бюджетами и сквозная аналитика до продаж.",
    bullets: [
      "Неограниченная семантика и кластеризация",
      "Все типы кампаний в Директ & Google Ads",
      "Сквозная аналитика (Roistat / BI-дашборд)",
      "Оптимизация под ДРР, LTV и чистую прибыль",
      "Личный Senior PPC-специалист на связи 24/7",
      "Гарантированное снижение CPL по договору",
    ],
  },
];

export function ContextAdSection() {
  const [selectedPlatform, setSelectedPlatform] = useState(platforms[0]!.id);
  const [selectedPackage, setSelectedPackage] = useState("pro");
  const [budget, setBudget] = useState<string>("150 000 ₽ - 300 000 ₽");
  
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const submitLead = useServerFn(sendLead);
  const navigate = useNavigate();

  const handleOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setPending(true);

    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const contact = String(fd.get("contact") ?? "").trim();
    const niche = String(fd.get("niche") ?? "").trim();

    if (!name || name.length < 2) {
      setErrorMsg("Укажите ваше имя");
      setPending(false);
      return;
    }
    if (!contact || contact.length < 5) {
      setErrorMsg("Укажите телефон или @telegram для связи");
      setPending(false);
      return;
    }

    const platformObj = platforms.find((p) => p.id === selectedPlatform);
    const packageObj = packages.find((pkg) => pkg.id === selectedPackage);

    const sourceText = `Заказ контекстной рекламы [Пакет: ${packageObj?.name || selectedPackage}, Платформа: ${platformObj?.name || selectedPlatform}, Бюджет: ${budget}]`;

    const leadData = {
      name,
      contact,
      niche: niche || `Пакет ${packageObj?.name}`,
      source: sourceText,
    };
    const [telegramResult, emailResult] = await Promise.allSettled([
      submitLead({ data: leadData }),
      sendLeadEmail(leadData),
    ]);
    setPending(false);
    if (telegramResult.status === "rejected" && emailResult.status === "rejected") {
      setErrorMsg("Не удалось отправить заявку. Попробуйте ещё раз или напишите нам в Telegram.");
      return;
    }
    setSuccess(true);
    void navigate({ to: "/thank-you" });
  };

  return (
    <section id="context-ad" className="relative border-t border-border py-24 lg:py-32 overflow-hidden">
      {/* Background Accent Glows */}
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-primary/10 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-96 w-96 rounded-full bg-primary/5 blur-[140px]" />

      <div className="mx-auto max-w-7xl px-5 lg:px-8 relative">
        <Reveal>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary uppercase tracking-widest">
            <Sparkles className="h-3.5 w-3.5" />
            Услуга «Под ключ»
          </div>
          <h2 className="mt-5 max-w-4xl font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.03] font-bold">
            Контекстная реклама в <span className="text-primary">Яндекс.Директ</span> & <span className="text-primary">Google Ads</span>
          </h2>
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-muted-foreground">
            Приводим горячих покупателей с сформированным спросом. Настраиваем поисковую рекламу, РСЯ, товарные галереи и автостратегии с гарантией снижения стоимости целевой заявки.
          </p>
        </Reveal>

        {/* Feature Cards Grid */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 70}>
              <div className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition duration-300 hover:border-primary/50 hover:shadow-[0_10px_30px_-15px_rgba(var(--primary-rgb),0.3)]">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary transition group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Interactive Platform Selector */}
        <Reveal delay={150}>
          <div className="mt-20 rounded-3xl border border-border bg-card/80 p-6 sm:p-8 lg:p-12 backdrop-blur-md">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-primary">Этап 1: Выбор платформ</span>
                <h3 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Где запускаем вашу рекламу?</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {platforms.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPlatform(p.id)}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold transition text-left",
                      selectedPlatform === p.id
                        ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "border-border bg-secondary/40 text-muted-foreground hover:border-primary/50 hover:text-foreground",
                    )}
                  >
                    <div className="font-bold">{p.name}</div>
                    <div className="text-[10px] opacity-80">{p.sub.split(",")[0]}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Packages Grid */}
            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  onClick={() => setSelectedPackage(pkg.id)}
                  className={cn(
                    "relative flex cursor-pointer flex-col rounded-2xl border p-6 sm:p-8 transition-all duration-300",
                    selectedPackage === pkg.id || pkg.featured
                      ? "border-primary bg-primary/[0.07] ring-2 ring-primary/40 shadow-xl"
                      : "border-border bg-background/60 hover:border-primary/40",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
                      {pkg.badge}
                    </span>
                    {pkg.featured && (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
                        <Sparkles className="h-3 w-3" /> Популярный выбор
                      </span>
                    )}
                  </div>

                  <h4 className="mt-4 font-display text-2xl font-bold">{pkg.name}</h4>
                  <p className="mt-1 text-xs text-muted-foreground">{pkg.desc}</p>

                  <p className="mt-6 text-base font-semibold text-primary">{pkg.hook}</p>
                  <span className="mt-1 text-xs font-medium text-muted-foreground/80">{pkg.term}</span>

                  <ul className="mt-6 grid flex-1 gap-2.5 border-t border-border/60 pt-6">
                    {pkg.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-xs sm:text-sm text-foreground/90">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => {
                      setSelectedPackage(pkg.id);
                      document.getElementById("context-order-form")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={cn(
                      "mt-8 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold transition",
                      selectedPackage === pkg.id || pkg.featured
                        ? "bg-primary text-primary-foreground hover:brightness-110 shadow-md"
                        : "border border-border bg-card text-foreground hover:border-primary hover:text-primary",
                    )}
                  >
                    Заказать {pkg.name} <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Direct Order Form Block */}
            <div id="context-order-form" className="mt-12 rounded-2xl border border-primary/30 bg-card p-6 sm:p-8 lg:p-10 shadow-2xl">
              <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] items-center">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-widest">
                    <MousePointerClick className="h-4 w-4" />
                    Форма моментального заказа
                  </div>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
                    Заказать контекстную рекламу
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    Заполните контакты — мы проведём <strong className="text-foreground">бесплатный экспресс-аудит вашей ниши</strong>, расчитаем прогноз CPL и отправим медиаплан в течение 30 минут.
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border/80 pt-6">
                    <div>
                      <div className="font-display text-xl font-bold text-primary">3-5 дней</div>
                      <div className="text-xs text-muted-foreground">до первых лидов</div>
                    </div>
                    <div>
                      <div className="font-display text-xl font-bold text-primary">до -45%</div>
                      <div className="text-xs text-muted-foreground">снижение цены заявки</div>
                    </div>
                  </div>
                </div>

                {/* Form Inputs */}
                <form onSubmit={handleOrder} className="grid gap-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Ваше имя *</label>
                    <input
                      name="name"
                      required
                      placeholder="Иван Иванов"
                      className="w-full rounded-xl border border-border bg-secondary/70 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">Телефон или Telegram *</label>
                    <input
                      name="contact"
                      required
                      placeholder="+7 (999) 000-00-00 или @username"
                      className="w-full rounded-xl border border-border bg-secondary/70 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">Ниша / Сайт</label>
                      <input
                        name="niche"
                        placeholder="Например: Недвижимость"
                        className="w-full rounded-xl border border-border bg-secondary/70 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-muted-foreground">Бюджет в месяц</label>
                      <select
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className="w-full rounded-xl border border-border bg-secondary/70 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary"
                      >
                        <option value="50 000 ₽ - 150 000 ₽">50 000 ₽ - 150 000 ₽</option>
                        <option value="150 000 ₽ - 300 000 ₽">150 000 ₽ - 300 000 ₽</option>
                        <option value="300 000 ₽ - 1 000 000 ₽">300 000 ₽ - 1 000 000 ₽</option>
                        <option value="Свыше 1 000 000 ₽">Свыше 1 000 000 ₽</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={pending}
                    className="mt-2 w-full rounded-xl bg-primary py-4 text-center text-sm font-bold text-primary-foreground transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60 shadow-lg shadow-primary/25"
                  >
                    {pending ? "Отправка заявки..." : "Рассчитать и заказать контекстную рекламу"}
                  </button>

                  {errorMsg && (
                    <p className="text-xs text-destructive text-center mt-1">{errorMsg}</p>
                  )}

                  <p className="text-center text-[11px] text-muted-foreground">
                    Нажимая кнопку, вы соглашаетесь на обработку персональных данных. Перезвоним за 15 минут.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
