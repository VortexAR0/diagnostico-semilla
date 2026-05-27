import { useState, useEffect, useRef } from "react";

/* ─── Paleta & tokens ─── */
const C = {
  ink:    "#0f1a10",
  ink2:   "#1e2e20",
  ink3:   "#4a6b4c",
  ink4:   "#8aaa8c",
  green:  "#2C5F2D",
  greenM: "#3d8040",
  greenL: "#6ab86d",
  lime:   "#b8e0b9",
  pale:   "#f2f8f2",
  cream:  "#f8f5ee",
  gold:   "#c8a44a",
  amber:  "#e8892a",
  red:    "#c0392b",
  border: "#d8e8d8",
  white:  "#ffffff",
};

/* ─── 35 preguntas mapeadas a dimensiones S.E.M.I.L.L.A. ─── */
const PREGUNTAS = [
  // S — Situación (5 px)
  { id:"s1", dim:"S", txt:"¿Cómo han sido tus ventas en los últimos 6 meses?", ops:[["Creciendo con fuerza",3],["Estables, sin variación notable",2],["Estancadas hace varios meses",1],["Decreciendo",0]] },
  { id:"s2", dim:"S", txt:"¿Cuántas personas trabajan en tu empresa, incluyéndote?", ops:[["1 (solo yo)",0],["2 a 5",1],["6 a 15",2],["Más de 15",3]] },
  { id:"s3", dim:"S", txt:"¿Cuántos años lleva operando tu empresa?", ops:[["Menos de 1 año",0],["1 a 2 años",1],["3 a 5 años",2],["Más de 5 años",3]] },
  { id:"s4", dim:"S", txt:"¿Tienes un proceso de ventas definido y documentado?", ops:[["Sí, claro y seguido por el equipo",3],["Más o menos, pero no está escrito",1],["No, cada venta es diferente",0],["No aplica (aún no tengo ventas)",0]] },
  { id:"s5", dim:"S", txt:"¿Qué tan predecible es tu flujo de caja mes a mes?", ops:[["Muy predecible, tengo ingresos recurrentes",3],["Algo predecible, tengo algunos contratos fijos",2],["Poco predecible, depende de cada proyecto",1],["Impredecible, no sé cuánto entra cada mes",0]] },

  // E — Estrategia (5 px)
  { id:"e1", dim:"E", txt:"¿Tienes definido con claridad quién es tu cliente ideal?", ops:[["Sí, con criterios específicos y documentados",3],["Tengo una idea, pero no está formalizada",1],["No, atiendo a quien llega",0],["Nunca lo he pensado",0]] },
  { id:"e2", dim:"E", txt:"¿De dónde viene la mayoría de tus nuevos clientes?", ops:[["Sistema activo: publicidad, contenido, prospección",3],["Mix: referidos + algo de marketing activo",2],["Casi todo por referidos o boca a boca",1],["No sé exactamente de dónde vienen",0]] },
  { id:"e3", dim:"E", txt:"¿Tienes una meta de ventas con número concreto para este año?", ops:[["Sí, con número y estrategia para lograrlo",3],["Sí, pero solo el número, sin estrategia",1],["Tengo una idea vaga pero sin número",0],["No tengo meta definida",0]] },
  { id:"e4", dim:"E", txt:"¿Cómo describirías tu posicionamiento frente a la competencia?", ops:[["Claro y diferenciado, el cliente lo percibe",3],["Tengo una diferenciación pero no la comunico bien",2],["Soy similar a la competencia, compito por precio",1],["No sé cómo me diferencio",0]] },
  { id:"e5", dim:"E", txt:"¿Tienes una estrategia para retener y hacer crecer a tus clientes actuales?", ops:[["Sí, programas de fidelización o upsell activos",3],["Algo informal, pero sin sistema",1],["No, vendo y espero que regresen",0],["Nunca lo he pensado",0]] },

  // M — Modelo de ingresos (5 px)
  { id:"m1", dim:"M", txt:"¿Cómo describes principalmente tu modelo de ingresos?", ops:[["Recurrente: suscripciones o contratos fijos",3],["Mixto: proyectos + algo recurrente",2],["Proyectos puntuales únicamente",1],["Aún estoy definiendo cómo voy a generar ingresos",0]] },
  { id:"m2", dim:"M", txt:"¿Qué porcentaje de tus ingresos proviene de 1 o 2 clientes?", ops:[["Menos del 20%, bien diversificado",3],["20% a 40%",2],["40% a 60%",1],["Más del 60% depende de 1-2 clientes",0]] },
  { id:"m3", dim:"M", txt:"¿Sabes cuál de tus productos o servicios es el más rentable?", ops:[["Sí, tengo claridad del margen de cada línea",3],["Tengo una idea aproximada",1],["No calculo rentabilidad por línea",0],["Vendo un solo producto/servicio",2]] },
  { id:"m4", dim:"M", txt:"¿Tienes ingresos que lleguen mientras duermes? (digitales, pasivos, licencias)", ops:[["Sí, representan parte importante de mis ingresos",3],["Tengo algo pequeño pero no es relevante",1],["No tengo, pero lo estoy explorando",1],["No, todo depende de mi trabajo activo",0]] },
  { id:"m5", dim:"M", txt:"¿Tu empresa podría seguir generando ingresos si tú te ausentes 2 semanas?", ops:[["Sí, sin problema, el sistema funciona solo",3],["Sí, con fricciones menores",2],["Habría problemas serios de caja",1],["Se detendría casi por completo",0]] },

  // I — Infraestructura (5 px)
  { id:"i1", dim:"I", txt:"¿Qué usas para gestionar clientes y oportunidades de venta?", ops:[["CRM profesional (HubSpot, Zoho, etc.)",3],["Hoja de cálculo o Google Sheets",1],["WhatsApp y notas personales",0],["Nada, lo tengo en la cabeza",0]] },
  { id:"i2", dim:"I", txt:"¿Tus procesos operativos clave están documentados?", ops:[["Sí, con manuales seguidos por el equipo",3],["Algunos están documentados, otros no",1],["Están en mi cabeza, sin documentar",0],["No tenemos procesos definidos",0]] },
  { id:"i3", dim:"I", txt:"¿Qué pasa si un miembro clave de tu equipo falta una semana?", ops:[["Continuamos normal, hay reemplazos y procesos",3],["Hay fricciones pero seguimos",2],["Nos afecta mucho",1],["El área se paraliza",0]] },
  { id:"i4", dim:"I", txt:"¿Usas herramientas de automatización en tu negocio?", ops:[["Sí, varias automatizaciones activas",3],["Algunas básicas (emails, facturación)",2],["Casi nada automatizado",1],["Todo es manual",0]] },
  { id:"i5", dim:"I", txt:"¿Tienes tableros o dashboards para monitorear el desempeño del negocio?", ops:[["Sí, reviso métricas clave semanalmente",3],["Reviso algo mensualmente, sin orden",1],["Rara vez reviso números",0],["No tengo métricas definidas",0]] },

  // L1 — Liderazgo (5 px)
  { id:"l1", dim:"L1", txt:"¿Qué tan autónomo es tu equipo para tomar decisiones sin consultarte?", ops:[["Muy autónomo, deciden la mayoría sin mí",3],["Deciden lo operativo, lo estratégico lo consultan",2],["Casi todo pasa por mí primero",1],["Todo absolutamente pasa por mí",0]] },
  { id:"l2", dim:"L1", txt:"¿Cómo defines el estilo de liderazgo en tu empresa?", ops:[["Distribuido, con responsabilidades claras por rol",3],["Intento distribuir pero me cuesta soltar",1],["Centralizado en mí por necesidad",0],["No hemos definido un estilo",0]] },
  { id:"l3", dim:"L1", txt:"¿Tu equipo conoce y entiende los objetivos del negocio este año?", ops:[["Sí, los conocen y los tienen como propios",3],["Los conocen pero no están del todo alineados",1],["Solo yo los conozco bien",0],["No hemos comunicado objetivos claros",0]] },
  { id:"l4", dim:"L1", txt:"¿Tienes reuniones de seguimiento con tu equipo?", ops:[["Sí, cadencia definida (semanal o quincenal)",3],["Ocasionalmente, cuando surge algo",1],["Casi nunca, trabajo muy individualmente",0],["No tengo equipo aún",1]] },
  { id:"l5", dim:"L1", txt:"¿Puedes tomarte vacaciones 2 semanas sin revisar el correo?", ops:[["Sí, sin problema",3],["Sí, pero reviso de vez en cuando",2],["No, necesito estar disponible",1],["Imposible, el negocio me necesita",0]] },

  // L2 — Limitantes (5 px)
  { id:"ll1", dim:"L2", txt:"¿Cuál es el principal freno de crecimiento de tu empresa?", ops:[["Ventas / captación de clientes",0],["Equipo / talento / estructura",1],["Procesos / operaciones",1],["Capital / flujo de caja",0]] },
  { id:"ll2", dim:"L2", txt:"¿Qué tan claro tienes el problema raíz que frena tu crecimiento?", ops:[["Muy claro, con evidencia",3],["Lo intuyo pero no lo he analizado bien",1],["Tengo varias hipótesis sin confirmar",0],["No sé qué nos está frenando",0]] },
  { id:"ll3", dim:"L2", txt:"¿Has intentado resolver este freno antes sin éxito?", ops:[["No, es primera vez que lo abordamos",2],["Sí, lo intentamos y no funcionó",1],["Sí, varias veces sin resultado",0],["No sabemos por dónde empezar",0]] },
  { id:"ll4", dim:"L2", txt:"¿Los problemas de tu empresa son urgentes o importantes?", ops:[["Importantes: tenemos tiempo de planear la solución",3],["Urgentes: necesitamos resultados en 60-90 días",1],["Ambos: hay incendios pero también problemas estructurales",1],["Crisis: algo amenaza la continuidad del negocio",0]] },
  { id:"ll5", dim:"L2", txt:"¿Tu principal limitante es visible para todo el equipo o solo para ti?", ops:[["Todos lo ven y lo reconocen",2],["Yo lo veo, el equipo no lo percibe igual",1],["Cada quien tiene su versión del problema",0],["No hay consenso sobre cuál es el problema",0]] },

  // A — Alineación (5 px)
  { id:"a1", dim:"A", txt:"¿Tienes una visión clara de lo que quieres que sea tu empresa en 3 años?", ops:[["Muy clara, escrita y comunicada al equipo",3],["La tengo pero no está escrita ni comunicada",1],["Tengo una idea vaga",0],["No, operamos al día",0]] },
  { id:"a2", dim:"A", txt:"¿Tus acciones diarias están alineadas con esa visión?", ops:[["Sí, casi siempre tomo decisiones pensando en el largo plazo",3],["A veces, pero la operación me consume",1],["Rara vez, el día a día absorbe todo",0],["No tengo visión de largo plazo",0]] },
  { id:"a3", dim:"A", txt:"¿Hay socios en el negocio? Si los hay, ¿están alineados?", ops:[["Sí, socios muy alineados en dirección y valores",3],["Sí, pero hay diferencias de visión no resueltas",0],["No tengo socios (solo yo)",3],["Hay tensiones societarias activas",0]] },
  { id:"a4", dim:"A", txt:"¿Tu empresa tiene valores o cultura definidos y vividos?", ops:[["Sí, definidos y el equipo los vive",3],["Definidos en papel, pero no siempre se viven",1],["No están formalizados pero hay una cultura implícita",1],["No tenemos cultura definida",0]] },
  { id:"a5", dim:"A", txt:"¿Qué tan bien comunicas la estrategia del negocio hacia adentro y afuera?", ops:[["Muy bien: equipo, clientes y aliados la entienden",3],["Internamente sí, externamente no tanto",2],["La comunicación interna es débil también",1],["No comunicamos estrategia activamente",0]] },
];

const DIMS = ["S","E","M","I","L1","L2","A"];
const DIM_LABELS = { S:"Situación", E:"Estrategia", M:"Modelo", I:"Infraestructura", L1:"Liderazgo", L2:"Limitantes", A:"Alineación" };
const DIM_DESCS  = {
  S:"Estado actual de ventas, equipo y operación",
  E:"Cómo consigues y retienes clientes",
  M:"Cómo y cuánto generas, con qué riesgos",
  I:"Herramientas, procesos y sistemas que soportan el negocio",
  L1:"Autonomía del equipo y capacidad de delegar del fundador",
  L2:"Claridad sobre qué frena el crecimiento",
  A:"Coherencia entre visión, estrategia y operación",
};
const DIM_COLOR  = { S:"#2C5F2D", E:"#1e5c7a", M:"#7a5c1e", I:"#5c1e7a", L1:"#1e7a5c", L2:"#7a1e3d", A:"#3d7a1e" };

// Scoring por dimensión
function calcScores(answers) {
  const maxPerDim = 5 * 3; // 5 preguntas x 3 pts max
  const scores = {};
  DIMS.forEach(d => {
    const qs = PREGUNTAS.filter(q => q.dim === d);
    const pts = qs.reduce((sum, q) => sum + (answers[q.id] ?? 0), 0);
    scores[d] = Math.round((pts / maxPerDim) * 100);
  });
  return scores;
}

function getLevel(pct) {
  if (pct >= 75) return { label:"Sólido",      color:"#2C5F2D", bg:"#eaf4ea", emoji:"🟢" };
  if (pct >= 45) return { label:"En desarrollo",color:"#a07828", bg:"#faf5e8", emoji:"🟡" };
  return               { label:"Crítico",       color:"#c0392b", bg:"#fdf0ee", emoji:"🔴" };
}

function getRoute(scores) {
  const criticos = DIMS.filter(d => scores[d] < 45).length;
  if (criticos >= 4) return "SEMILLA";
  if (criticos >= 2) return "RAICES";
  return "IMPACTO";
}

// Agrupar preguntas por pantalla (7 pantallas, 5 preguntas c/u)
const SCREENS = DIMS.map(d => ({ dim: d, preguntas: PREGUNTAS.filter(q => q.dim === d) }));

/* ─── Radar SVG ─── */
function Radar({ scores, size = 220, animated = false }) {
  const dims = DIMS;
  const n = dims.length;
  const cx = size / 2, cy = size / 2;
  const maxR = size * 0.36;
  const [prog, setProg] = useState(animated ? 0 : 1);
  const ref = useRef();

  useEffect(() => {
    if (!animated) return;
    let start = null;
    const dur = 1000;
    const tick = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const smooth = p < 1 ? p * p * (3 - 2 * p) : 1;
      setProg(smooth);
      if (p < 1) ref.current = requestAnimationFrame(tick);
    };
    ref.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ref.current);
  }, [animated, scores]);

  const angle = i => (Math.PI * 2 * i) / n - Math.PI / 2;
  const pt = (i, r) => [cx + r * Math.cos(angle(i)), cy + r * Math.sin(angle(i))];
  const rings = [0.25, 0.5, 0.75, 1];

  const dataPoints = dims.map((d, i) => {
    const v = (scores[d] ?? 0) / 100;
    return pt(i, maxR * v * prog);
  });
  const polyPath = dataPoints.map((p, i) =>
    `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`
  ).join(" ") + " Z";

  const worst = DIMS.reduce((a, d) => (scores[d] < scores[a] ? d : a), DIMS[0]);
  const fillColor = scores[worst] < 45 ? "#ef4444" : scores[worst] < 75 ? "#f59e0b" : "#22c55e";

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow:"visible" }}>
      {rings.map((r, ri) => {
        const pts = dims.map((_, i) => pt(i, maxR * r));
        const p = pts.map((pp, i) => `${i===0?"M":"L"}${pp[0].toFixed(1)},${pp[1].toFixed(1)}`).join(" ") + " Z";
        return <path key={ri} d={p} fill="none" stroke={C.border} strokeWidth={0.5} />;
      })}
      {dims.map((_, i) => {
        const [x, y] = pt(i, maxR);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={C.border} strokeWidth={0.5} />;
      })}
      <path d={polyPath} fill={fillColor} fillOpacity={0.15} stroke={fillColor} strokeWidth={1.5} strokeOpacity={0.8} />
      {dataPoints.map(([x, y], i) => {
        const d = dims[i];
        const col = DIM_COLOR[d];
        return <circle key={i} cx={x} cy={y} r={3.5} fill={col} stroke={C.white} strokeWidth={1} />;
      })}
      {dims.map((d, i) => {
        const [x, y] = pt(i, maxR + 20);
        const lv = getLevel(scores[d] ?? 0);
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central"
            fontSize={8.5} fontWeight="700" fill={lv.color}
            fontFamily="'DM Mono', monospace">{d}</text>
        );
      })}
    </svg>
  );
}

/* ─── Progress bar ─── */
function ProgressBar({ current, total }) {
  const pct = (current / total) * 100;
  return (
    <div style={{ height:3, background:C.border, borderRadius:99, overflow:"hidden", marginBottom:24 }}>
      <div style={{ width:`${pct}%`, height:"100%",
        background:`linear-gradient(90deg, ${C.green}, ${C.greenL})`,
        borderRadius:99, transition:"width .4s ease" }} />
    </div>
  );
}

/* ─── Opción radio ─── */
function Opcion({ txt, selected, onClick }) {
  return (
    <div onClick={onClick} style={{
      display:"flex", alignItems:"center", gap:12, padding:"11px 16px",
      border:`1.5px solid ${selected ? C.green : C.border}`,
      borderRadius:10, cursor:"pointer",
      background: selected ? "#eaf4ea" : C.white,
      transition:"all .14s",
      marginBottom:8,
    }}>
      <div style={{
        width:18, height:18, borderRadius:"50%", flexShrink:0,
        border:`2px solid ${selected ? C.green : C.ink4}`,
        background: selected ? C.green : "transparent",
        display:"flex", alignItems:"center", justifyContent:"center",
        transition:"all .14s",
      }}>
        {selected && <div style={{ width:6, height:6, borderRadius:"50%", background:C.white }} />}
      </div>
      <span style={{ fontSize:13.5, color: selected ? C.ink : C.ink3, fontFamily:"'DM Sans', sans-serif", lineHeight:1.4 }}>{txt}</span>
    </div>
  );
}

/* ─── App principal ─── */
export default function AutoDiagnostico() {
  const [phase, setPhase]     = useState("intro");   // intro | quiz | result
  const [screenIdx, setScreenIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [animResult, setAnimResult] = useState(false);
  const [empresa, setEmpresa] = useState("");
  const [email, setEmail]     = useState("");
  const [nombre, setNombre]   = useState("");

  const currentScreen = SCREENS[screenIdx];
  const totalQ = PREGUNTAS.length;
  const answeredQ = Object.keys(answers).length;

  const screenAnswered = currentScreen
    ? currentScreen.preguntas.every(q => answers[q.id] !== undefined)
    : true;

  const scores  = calcScores(answers);
  const route   = getRoute(scores);
  const overall = Math.round(DIMS.reduce((s, d) => s + (scores[d] ?? 0), 0) / DIMS.length);

  const criticos   = DIMS.filter(d => scores[d] < 45).map(d => DIM_LABELS[d]);
  const solidos    = DIMS.filter(d => scores[d] >= 75).map(d => DIM_LABELS[d]);
  const top3hallazgos = DIMS
    .map(d => ({ d, s: scores[d] }))
    .sort((a, b) => a.s - b.s)
    .slice(0, 3)
    .map(({ d }) => d);

  const ROUTE_DATA = {
    SEMILLA: { label:"S.E.M.I.L.L.A. Profundo", color:"#c0392b", bg:"#fdf0ee",
      desc:"Tu empresa tiene múltiples brechas estructurales que necesitan diagnóstico profundo antes de implementar cualquier cambio. Implementar sin diagnóstico completo es construir sobre fundamentos inestables." },
    RAICES:  { label:"R.A.I.C.E.S. en Acción",  color:"#a07828", bg:"#faf5e8",
      desc:"Tienes fundamentos parciales. La ruta correcta es implementar cambios acompañados en las áreas críticas identificadas, con seguimiento estructurado." },
    IMPACTO: { label:"I.M.P.A.C.T.O. y Escala", color:C.green,   bg:"#eaf4ea",
      desc:"Tu empresa tiene fundamentos sólidos. El siguiente paso es construir los sistemas que te permitan escalar sin depender de tu presencia constante." },
  };
  const rd = ROUTE_DATA[route];

  function goNext() {
    if (screenIdx < SCREENS.length - 1) {
      setScreenIdx(i => i + 1);
      window.scrollTo(0, 0);
    } else {
      setPhase("result");
      setTimeout(() => setAnimResult(true), 100);
    }
  }
  function goPrev() {
    if (screenIdx > 0) setScreenIdx(i => i - 1);
  }

  const s = {
    root: {
      minHeight:"100vh",
      background: phase === "intro" ? `linear-gradient(160deg, ${C.ink} 0%, ${C.ink2} 100%)` : C.cream,
      fontFamily:"'DM Sans', sans-serif",
    },
    /* ── INTRO ── */
    introWrap: { maxWidth:680, margin:"0 auto", padding:"60px 24px", minHeight:"100vh", display:"flex", flexDirection:"column", justifyContent:"center" },
    leaf: { width:56, height:56, marginBottom:24 },
    intro_eyebrow: { fontSize:11, fontWeight:700, color:C.greenL, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:12 },
    intro_h1: { fontSize:44, fontWeight:700, color:C.white, lineHeight:1.1, letterSpacing:"-0.03em", marginBottom:16 },
    intro_h1_accent: { color:C.greenL },
    intro_body: { fontSize:16, color:C.ink4, lineHeight:1.7, marginBottom:32, maxWidth:520 },
    intro_chips: { display:"flex", gap:8, flexWrap:"wrap", marginBottom:40 },
    chip: { fontSize:11, padding:"4px 12px", borderRadius:99, border:`1px solid ${C.ink3}`, color:C.ink4 },
    chip_green: { fontSize:11, padding:"4px 12px", borderRadius:99, background:C.greenM, color:C.white, fontWeight:600 },
    intro_form: { display:"flex", flexDirection:"column", gap:10, marginBottom:24, maxWidth:420 },
    inp: {
      padding:"12px 16px", borderRadius:10, border:`1.5px solid ${C.ink3}`,
      background:"rgba(255,255,255,0.06)", color:C.white,
      fontSize:14, fontFamily:"'DM Sans', sans-serif", outline:"none",
    },
    btn_cta: {
      padding:"14px 32px", borderRadius:12, background:C.green,
      color:C.white, fontSize:15, fontWeight:700, border:"none",
      cursor:"pointer", letterSpacing:"-0.01em",
      display:"inline-flex", alignItems:"center", gap:8,
      transition:"opacity .15s",
    },
    btn_cta_disabled: { opacity:0.4, cursor:"default" },
    /* ── QUIZ ── */
    quiz_header: {
      background:C.white, borderBottom:`1px solid ${C.border}`,
      padding:"14px 24px", display:"flex", alignItems:"center", justifyContent:"space-between",
      position:"sticky", top:0, zIndex:10,
    },
    quiz_logo: { display:"flex", alignItems:"center", gap:8 },
    quiz_logo_text: { fontSize:13, fontWeight:700, color:C.green },
    quiz_logo_sub:  { fontSize:9,  color:C.ink4, letterSpacing:"0.08em", fontFamily:"'DM Mono', monospace" },
    quiz_counter: { fontSize:11, color:C.ink4, fontFamily:"'DM Mono', monospace" },
    quiz_body: { maxWidth:640, margin:"0 auto", padding:"32px 24px 80px" },
    dim_tag: (d) => ({
      display:"inline-block", marginBottom:10,
      fontSize:10, fontWeight:700, letterSpacing:"0.08em",
      padding:"4px 12px", borderRadius:99,
      background: DIM_COLOR[d] + "18",
      color: DIM_COLOR[d],
      border:`1px solid ${DIM_COLOR[d]}40`,
    }),
    quiz_h2: { fontSize:22, fontWeight:700, color:C.ink, letterSpacing:"-0.02em", marginBottom:4 },
    quiz_desc: { fontSize:13, color:C.ink3, marginBottom:24, lineHeight:1.5 },
    q_label: { fontSize:14, fontWeight:600, color:C.ink2, marginBottom:10, lineHeight:1.4 },
    q_num: { fontSize:11, color:C.ink4, marginBottom:6, fontFamily:"'DM Mono', monospace" },
    q_block: { marginBottom:24 },
    nav_row: {
      position:"fixed", bottom:0, left:0, right:0,
      background:C.white, borderTop:`1px solid ${C.border}`,
      padding:"12px 24px", display:"flex", justifyContent:"space-between", alignItems:"center",
    },
    btn_back: {
      padding:"10px 20px", borderRadius:10, border:`1px solid ${C.border}`,
      background:"transparent", color:C.ink3, fontSize:13, cursor:"pointer",
      fontFamily:"'DM Sans', sans-serif",
    },
    btn_next: (disabled) => ({
      padding:"11px 26px", borderRadius:10, border:"none",
      background: disabled ? C.border : C.green,
      color: disabled ? C.ink4 : C.white,
      fontSize:13, fontWeight:600, cursor: disabled ? "default" : "pointer",
      fontFamily:"'DM Sans', sans-serif", transition:"all .15s",
    }),
    /* ── RESULT ── */
    result_wrap: { maxWidth:700, margin:"0 auto", padding:"32px 24px 60px" },
    result_header: {
      background:C.ink, borderRadius:16, padding:"28px 28px 24px",
      marginBottom:20, color:C.white,
    },
    rh_eyebrow: { fontSize:10, color:C.greenL, fontWeight:700, letterSpacing:"0.1em", marginBottom:8 },
    rh_h1: { fontSize:28, fontWeight:700, letterSpacing:"-0.03em", marginBottom:4 },
    rh_sub: { fontSize:13, color:C.ink4 },
    overall_badge: { display:"flex", alignItems:"center", gap:12, marginTop:20 },
    overall_num: { fontSize:52, fontWeight:700, color:C.white, fontFamily:"'DM Mono', monospace", lineHeight:1 },
    overall_label: { fontSize:13, color:C.ink4 },
    card: {
      background:C.white, border:`1px solid ${C.border}`,
      borderRadius:12, padding:"20px 22px", marginBottom:14,
    },
    card_h: { fontSize:10, fontWeight:700, color:C.ink4, letterSpacing:"0.08em", marginBottom:14 },
    dim_row: { display:"flex", alignItems:"center", gap:10, marginBottom:10 },
    dim_label_txt: { flex:1, fontSize:12, fontWeight:600, color:C.ink2 },
    dim_bar_wrap: { flex:2, height:6, background:C.pale, borderRadius:99, overflow:"hidden" },
    dim_bar_fill: (pct, d) => ({
      width:`${pct}%`, height:"100%", borderRadius:99,
      background: DIM_COLOR[d],
      transition:"width .8s ease",
    }),
    dim_pct: { fontSize:11, fontFamily:"'DM Mono', monospace", minWidth:32, textAlign:"right" },
    route_card: {
      borderRadius:12, padding:"18px 22px", marginBottom:14,
      background: rd.bg, border:`1.5px solid ${rd.color}40`,
    },
    route_eyebrow: { fontSize:9, fontWeight:700, letterSpacing:"0.1em", color:rd.color, marginBottom:6 },
    route_label: { fontSize:17, fontWeight:700, color:rd.color, marginBottom:6 },
    route_desc: { fontSize:13, color:C.ink3, lineHeight:1.6 },
    hallazgo_card: (i) => ({
      display:"flex", gap:12, padding:"12px 14px", borderRadius:10,
      background:C.pale, marginBottom:8,
    }),
    hall_num: { width:22, height:22, borderRadius:"50%", background:C.green, color:C.white,
      fontSize:11, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
    hall_dim: { fontSize:12, fontWeight:700, color:C.ink, marginBottom:2 },
    hall_insight: { fontSize:12, color:C.ink3, lineHeight:1.5 },
    cta_card: {
      background: `linear-gradient(135deg, ${C.ink} 0%, ${C.ink2} 100%)`,
      borderRadius:16, padding:"28px", marginTop:20, textAlign:"center",
    },
    cta_h: { fontSize:20, fontWeight:700, color:C.white, marginBottom:8, letterSpacing:"-0.02em" },
    cta_body: { fontSize:13, color:C.ink4, lineHeight:1.6, marginBottom:20, maxWidth:420, marginLeft:"auto", marginRight:"auto" },
    btn_cta_result: {
      padding:"13px 28px", borderRadius:12, background:C.green,
      color:C.white, fontSize:14, fontWeight:700, border:"none",
      cursor:"pointer", letterSpacing:"-0.01em",
    },
  };

  const HALLAZGOS_MAP = {
    S: ["Tu situación comercial tiene brechas que limitan la predictibilidad del negocio. Ordenar el estado actual es el primer paso antes de escalar.", "El equipo y la operación están en una etapa de consolidación que requiere atención estructurada."],
    E: ["Tu motor de adquisición depende demasiado de factores no controlables. Construir un sistema activo es la palanca de mayor impacto.", "La definición del cliente ideal y el posicionamiento son las dos piezas que más aceleran el crecimiento cuando se clarifican."],
    M: ["La concentración de riesgo en tu modelo de ingresos es la amenaza más silenciosa. Un solo cambio externo puede afectar severamente tu flujo.", "Hay oportunidades de recurrencia en tu modelo que aún no estás aprovechando."],
    I: ["Tu infraestructura operativa depende demasiado de personas específicas, incluyéndote a ti. Documentar y sistematizar libera tu tiempo para lo estratégico.", "Las herramientas que usas no están a la altura del negocio que quieres construir."],
    L1:["La autonomía de tu equipo es el mayor limitante de escala. Un negocio que depende del fundador para operar no puede crecer.", "Distribuir la toma de decisiones no es perder control — es multiplicar la capacidad de ejecución."],
    L2:["La claridad sobre el problema raíz es escasa. Sin diagnóstico preciso, cualquier solución es una apuesta.", "Hay urgencia pero poca claridad estructural sobre qué resolver primero."],
    A: ["Hay una brecha entre lo que quieres construir y cómo estás operando hoy. Cerrar esa brecha requiere primero hacerla visible.", "La alineación estratégica — entre visión, operación y equipo — es el pegamento que hace que todo lo demás funcione."],
  };

  /* ── INTRO ── */
  if (phase === "intro") {
    const canStart = nombre.trim() && email.trim() && empresa.trim();
    return (
      <div style={s.root}>
        <div style={s.introWrap}>
          <svg style={s.leaf} viewBox="0 0 56 56" fill="none">
            <path d="M28 6C28 6 10 16 10 32C10 41.941 18.059 50 28 50C37.941 50 46 41.941 46 32C46 16 28 6 28 6Z" fill={C.greenM} fillOpacity={0.7}/>
            <path d="M28 18C28 18 18 26 18 34C18 39.523 22.477 44 28 44C33.523 44 38 39.523 38 34C38 26 28 18 28 18Z" fill={C.green}/>
          </svg>
          <div style={s.intro_eyebrow}>Simbiosis Academy · Herramienta gratuita</div>
          <h1 style={s.intro_h1}>
            Diagnóstico<br/>
            <span style={s.intro_h1_accent}>S.E.M.I.L.L.A.™</span>
          </h1>
          <p style={s.intro_body}>
            35 preguntas. 7 dimensiones. Un radar completo de las brechas que frenan tu crecimiento — con la ruta exacta para resolverlas.
          </p>
          <div style={s.intro_chips}>
            <span style={s.chip_green}>100% gratuito</span>
            <span style={s.chip}>~8 minutos</span>
            <span style={s.chip}>Metodología Framework Consulting™</span>
            <span style={s.chip}>Reporte personalizado</span>
          </div>
          <div style={s.intro_form}>
            {[
              [nombre, setNombre, "Tu nombre completo"],
              [email,  setEmail,  "tu@email.com"],
              [empresa,setEmpresa,"Nombre de tu empresa"],
            ].map(([val, set, ph], i) => (
              <input key={i} value={val} onChange={e => set(e.target.value)}
                placeholder={ph} type={i===1?"email":"text"}
                style={s.inp}
                onFocus={e => e.target.style.borderColor = C.greenL}
                onBlur={e => e.target.style.borderColor = C.ink3}
              />
            ))}
          </div>
          <button
            style={{ ...s.btn_cta, ...(canStart ? {} : s.btn_cta_disabled) }}
            onClick={() => { if (canStart) setPhase("quiz"); }}
          >
            Comenzar diagnóstico
            <svg width={18} height={18} viewBox="0 0 18 18" fill="none">
              <path d="M4 9H14M10 5L14 9L10 13" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <p style={{ fontSize:11, color:C.ink4, marginTop:12 }}>
            Tus datos son confidenciales · Simbiosis JAC, S.R.L.
          </p>
        </div>
      </div>
    );
  }

  /* ── QUIZ ── */
  if (phase === "quiz") {
    return (
      <div style={s.root}>
        <header style={s.quiz_header}>
          <div style={s.quiz_logo}>
            <svg width={22} height={22} viewBox="0 0 56 56" fill="none">
              <path d="M28 6C28 6 10 16 10 32C10 41.941 18.059 50 28 50C37.941 50 46 41.941 46 32C46 16 28 6 28 6Z" fill={C.greenM} fillOpacity={0.7}/>
              <path d="M28 18C28 18 18 26 18 34C18 39.523 22.477 44 28 44C33.523 44 38 39.523 38 34C38 26 28 18 28 18Z" fill={C.green}/>
            </svg>
            <div>
              <div style={s.quiz_logo_text}>Simbiosis Academy</div>
              <div style={s.quiz_logo_sub}>DIAGNÓSTICO S.E.M.I.L.L.A.™</div>
            </div>
          </div>
          <div style={s.quiz_counter}>{answeredQ} / {totalQ} respondidas</div>
        </header>

        <div style={s.quiz_body}>
          <ProgressBar current={screenIdx} total={SCREENS.length} />

          <span style={s.dim_tag(currentScreen.dim)}>
            {currentScreen.dim} — {DIM_LABELS[currentScreen.dim]}
          </span>
          <h2 style={s.quiz_h2}>{DIM_LABELS[currentScreen.dim]}</h2>
          <p style={s.quiz_desc}>{DIM_DESCS[currentScreen.dim]}</p>

          {currentScreen.preguntas.map((q, qi) => (
            <div key={q.id} style={s.q_block}>
              <div style={s.q_num}>Pregunta {qi + 1} de {currentScreen.preguntas.length}</div>
              <div style={s.q_label}>{q.txt}</div>
              {q.ops.map(([txt, pts]) => (
                <Opcion key={txt} txt={txt}
                  selected={answers[q.id] === pts && answers[`${q.id}_txt`] === txt}
                  onClick={() => setAnswers(a => ({ ...a, [q.id]: pts, [`${q.id}_txt`]: txt }))}
                />
              ))}
            </div>
          ))}
        </div>

        <div style={s.nav_row}>
          <button style={s.btn_back} onClick={goPrev} disabled={screenIdx === 0}>← Anterior</button>
          <span style={{ fontSize:11, color:C.ink4 }}>{screenIdx+1} / {SCREENS.length}</span>
          <button style={s.btn_next(!screenAnswered)} onClick={goNext} disabled={!screenAnswered}>
            {screenIdx === SCREENS.length - 1 ? "Ver mi diagnóstico →" : "Continuar →"}
          </button>
        </div>
      </div>
    );
  }

  /* ── RESULT ── */
  return (
    <div style={s.root}>
      <div style={s.result_wrap}>

        {/* Header oscuro */}
        <div style={s.result_header}>
          <div style={s.rh_eyebrow}>DIAGNÓSTICO S.E.M.I.L.L.A.™ · SIMBIOSIS ACADEMY</div>
          <div style={s.rh_h1}>{nombre || "Tu empresa"}</div>
          <div style={s.rh_sub}>{empresa} · Generado {new Date().toLocaleDateString("es-CR")}</div>
          <div style={s.overall_badge}>
            <div style={s.overall_num}>{overall}</div>
            <div>
              <div style={{ fontSize:15, fontWeight:700, color: overall >= 75 ? C.greenL : overall >= 45 ? C.gold : "#f87171" }}>
                {overall >= 75 ? "Sólido" : overall >= 45 ? "En desarrollo" : "Atención requerida"}
              </div>
              <div style={s.overall_label}>Score de madurez empresarial / 100</div>
            </div>
          </div>
        </div>

        {/* Radar + semáforo */}
        <div style={{ ...s.card, display:"flex", gap:24, alignItems:"flex-start", flexWrap:"wrap" }}>
          <div>
            <div style={s.card_h}>RADAR S.E.M.I.L.L.A.™</div>
            <Radar scores={scores} size={200} animated={animResult} />
          </div>
          <div style={{ flex:1, minWidth:200 }}>
            <div style={s.card_h}>DIMENSIONES</div>
            {DIMS.map(d => {
              const pct = scores[d] ?? 0;
              const lv  = getLevel(pct);
              return (
                <div key={d} style={s.dim_row}>
                  <div style={s.dim_label_txt}>{lv.emoji} {DIM_LABELS[d]}</div>
                  <div style={s.dim_bar_wrap}>
                    <div style={s.dim_bar_fill(pct, d)} />
                  </div>
                  <div style={{ ...s.dim_pct, color: lv.color }}>{pct}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ruta recomendada */}
        <div style={s.route_card}>
          <div style={s.route_eyebrow}>RUTA RECOMENDADA</div>
          <div style={s.route_label}>Modelo {rd.label}</div>
          <div style={s.route_desc}>{rd.desc}</div>
        </div>

        {/* Top 3 hallazgos */}
        <div style={s.card}>
          <div style={s.card_h}>TOP 3 BRECHAS A TRABAJAR</div>
          {top3hallazgos.map((d, i) => {
            const txt = (HALLAZGOS_MAP[d] ?? [""])[0];
            return (
              <div key={d} style={s.hallazgo_card(i)}>
                <div style={s.hall_num}>{i+1}</div>
                <div>
                  <div style={{ ...s.hall_dim, color: DIM_COLOR[d] }}>{DIM_LABELS[d]} — {getLevel(scores[d]).label} ({scores[d]}/100)</div>
                  <div style={s.hall_insight}>{txt}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Fortalezas si existen */}
        {solidos.length > 0 && (
          <div style={{ ...s.card, background:"#eaf4ea", border:`1px solid ${C.lime}` }}>
            <div style={{ ...s.card_h, color:C.green }}>DIMENSIONES SÓLIDAS</div>
            <p style={{ fontSize:13, color:C.green, margin:0 }}>
              {solidos.join(" · ")} — Estas dimensiones son fundamentos sobre los que puedes escalar.
            </p>
          </div>
        )}

        {/* CTA */}
        <div style={s.cta_card}>
          <div style={s.cta_h}>Tu diagnóstico está listo.<br/>El siguiente paso lo hace César.</div>
          <p style={s.cta_body}>
            Este autodiagnóstico es el punto de partida. Una sesión de diagnóstico con César Arias profundiza cada brecha y construye tu plan de implementación personalizado.
          </p>
          <button style={s.btn_cta_result}
            onClick={() => window.open("https://simbiosis360.com/aplicar", "_blank")}>
            Solicitar sesión de diagnóstico →
          </button>
          <div style={{ fontSize:11, color:C.ink4, marginTop:12 }}>
            Sin costo · César revisa tu perfil antes de la sesión
          </div>
        </div>

      </div>
    </div>
  );
}
