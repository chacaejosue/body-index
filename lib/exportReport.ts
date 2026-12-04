import { CalculationReport } from "./types";

/**
 * Renderiza un resumen metabólico minimalista en un canvas 2D de alta resolución
 * (1080 x 1320 px), reutilizado tanto para descarga PNG como para impresión/PDF en A4.
 */
export function generateReportCanvas(report: CalculationReport): HTMLCanvasElement | null {
  const { perfil, imc, tmb, get: getMetrics } = report;

  const width = 1080;
  const height = 1320;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const pad = 48;
  const contentW = width - pad * 2;
  const fontSans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  const fontMono = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

  // Fondo blanco limpio con borde sutil
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ctx.beginPath();
  ctx.strokeStyle = "#e4e4e7";
  ctx.lineWidth = 1.5;
  ctx.roundRect(16, 16, width - 32, height - 32, 20);
  ctx.stroke();

  // ==========================================
  // 1. CABECERA MINIMALISTA (Logo + Título + Fecha)
  // ==========================================
  ctx.save();
  ctx.translate(pad, 42);
  ctx.scale(0.068, 0.068);

  const archGrad = ctx.createLinearGradient(150, 650, 850, 650);
  archGrad.addColorStop(0, "#00a86b");
  archGrad.addColorStop(0.5, "#84cc16");
  archGrad.addColorStop(1, "#ea580c");

  ctx.beginPath();
  ctx.strokeStyle = archGrad;
  ctx.lineWidth = 96;
  ctx.lineCap = "round";
  ctx.stroke(new Path2D("M 152 650 A 375 375 0 1 1 848 650"));

  ctx.beginPath();
  ctx.fillStyle = "#0f766e";
  ctx.arc(500, 395, 80, 0, 2 * Math.PI);
  ctx.fill();

  ctx.beginPath();
  ctx.fillStyle = "#0d9488";
  ctx.fill(
    new Path2D(`
      M 500 514
      C 472 514 380 456 284 411
      C 256 399 240 417 252 437
      C 260 450 274 466 294 476
      C 334 502 376 544 415 598
      C 428 622 436 652 448 698
      C 460 746 470 798 482 842
      C 488 858 512 858 518 842
      C 530 798 540 746 552 698
      C 564 652 572 622 585 598
      C 624 544 666 502 706 476
      C 726 466 740 450 748 437
      C 760 417 744 399 716 411
      C 620 456 528 514 500 514
      Z
    `)
  );
  ctx.restore();

  ctx.fillStyle = "#18181b";
  ctx.font = `bold 30px ${fontSans}`;
  ctx.fillText("bodyindex", pad + 82, 74);

  ctx.fillStyle = "#71717a";
  ctx.font = `16px ${fontSans}`;
  ctx.fillText("Resumen metabólico", pad + 82, 98);

  const fechaStr = new Date().toLocaleDateString("es-ES", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  ctx.textAlign = "right";
  ctx.fillStyle = "#71717a";
  ctx.font = `15px ${fontMono}`;
  ctx.fillText(fechaStr, width - pad, 82);
  ctx.textAlign = "left";

  // ==========================================
  // 2. PERFIL EN UNA SOLA BANDA LIMPIA
  // ==========================================
  const actividadLabels: Record<string, string> = {
    sedentario: "Sedentario",
    ligero: "Ligero",
    moderado: "Moderado",
    fuerte: "Activo",
    muy_fuerte: "Atleta",
  };

  const perfilParts = [
    perfil.sexo === "masculino" ? "Masculino" : "Femenino",
    `${perfil.edad} años`,
    `${perfil.peso_kg.toFixed(1)} kg`,
    `${Math.round(perfil.estatura_m * 100)} cm`,
    `Actividad ${actividadLabels[perfil.nivel_actividad] || perfil.nivel_actividad}`,
  ];
  if (perfil.porcentaje_grasa) {
    perfilParts.push(`${perfil.porcentaje_grasa}% grasa`);
  } else if (imc.rfm_grasa_estimada) {
    perfilParts.push(`~${imc.rfm_grasa_estimada}% grasa est.`);
  }

  const bioY = 132;
  ctx.beginPath();
  ctx.fillStyle = "#fafafa";
  ctx.roundRect(pad, bioY, contentW, 62, 12);
  ctx.fill();
  ctx.strokeStyle = "#e4e4e7";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#3f3f46";
  ctx.font = `500 17px ${fontSans}`;
  ctx.fillText(perfilParts.join("   ·   "), pad + 24, bioY + 37);

  // ==========================================
  // 3. TARJETA PRINCIPAL: META CALÓRICA DIARIA
  // ==========================================
  const diffKcal = getMetrics.diferencia_calorica_kcal;
  const objetivoTexto =
    diffKcal === 0
      ? "Mantenimiento"
      : diffKcal < 0
      ? `Déficit ${Math.abs(diffKcal).toFixed(0)} kcal/día`
      : `Superávit +${diffKcal.toFixed(0)} kcal/día`;

  const ritmoTexto =
    diffKcal === 0
      ? "Peso estable (0.0 kg/sem)"
      : diffKcal < -450
      ? "Ritmo estimado: -0.6 a -0.8 kg/sem"
      : diffKcal < 0
      ? "Ritmo estimado: -0.35 a -0.5 kg/sem"
      : diffKcal <= 300
      ? "Ritmo estimado: +0.2 a +0.3 kg/sem"
      : "Ritmo estimado: +0.35 a +0.5 kg/sem";

  const heroY = 220;
  const heroH = 228;
  ctx.beginPath();
  ctx.fillStyle = "#fffbeb";
  ctx.roundRect(pad, heroY, contentW, heroH, 16);
  ctx.fill();
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = "#92400e";
  ctx.font = `bold 14px ${fontMono}`;
  ctx.fillText("META CALÓRICA DIARIA", pad + 28, heroY + 42);

  ctx.textAlign = "right";
  ctx.fillStyle = "#b45309";
  ctx.font = `600 16px ${fontSans}`;
  ctx.fillText(objetivoTexto, width - pad - 28, heroY + 42);
  ctx.textAlign = "left";

  ctx.fillStyle = "#18181b";
  ctx.font = `bold 76px ${fontMono}`;
  const metaVal = getMetrics.calorias_objetivo_kcal.toFixed(0);
  ctx.fillText(metaVal, pad + 28, heroY + 136);

  const metaWidth = ctx.measureText(metaVal).width;
  ctx.fillStyle = "#71717a";
  ctx.font = `22px ${fontSans}`;
  ctx.fillText("kcal / día", pad + 28 + metaWidth + 14, heroY + 136);

  ctx.fillStyle = "#78350f";
  ctx.font = `17px ${fontSans}`;
  ctx.fillText(
    `${ritmoTexto}   ·   Mantenimiento: ${getMetrics.get_mantenimiento_kcal.toFixed(0)} kcal`,
    pad + 28,
    heroY + 190
  );

  // ==========================================
  // 4. IMC Y TMB (2 TARJETAS SIMÉTRICAS)
  // ==========================================
  const rowY = 474;
  const gap = 24;
  const halfW = (contentW - gap) / 2;
  const cardH = 210;

  // Tarjeta IMC
  ctx.beginPath();
  ctx.fillStyle = "#fafafa";
  ctx.roundRect(pad, rowY, halfW, cardH, 14);
  ctx.fill();
  ctx.strokeStyle = "#e4e4e7";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#71717a";
  ctx.font = `bold 14px ${fontMono}`;
  ctx.fillText("IMC", pad + 26, rowY + 38);

  ctx.textAlign = "right";
  ctx.fillStyle = imc.color_semaforo;
  ctx.font = `bold 15px ${fontSans}`;
  ctx.fillText(imc.clasificacion_oms.split(" (")[0], pad + halfW - 26, rowY + 38);
  ctx.textAlign = "left";

  ctx.fillStyle = "#18181b";
  ctx.font = `bold 54px ${fontMono}`;
  const imcStr = imc.imc_estandar.toFixed(1);
  ctx.fillText(imcStr, pad + 26, rowY + 114);

  const imcW = ctx.measureText(imcStr).width;
  ctx.fillStyle = "#71717a";
  ctx.font = `18px ${fontSans}`;
  ctx.fillText("kg/m²", pad + 26 + imcW + 10, rowY + 114);

  ctx.fillStyle = "#71717a";
  ctx.font = `16px ${fontSans}`;
  ctx.fillText(
    `Rango saludable: ${imc.peso_minimo_saludable_kg} – ${imc.peso_maximo_saludable_kg} kg`,
    pad + 26,
    rowY + 172
  );

  // Tarjeta TMB
  const tmbX = pad + halfW + gap;
  ctx.beginPath();
  ctx.fillStyle = "#fafafa";
  ctx.roundRect(tmbX, rowY, halfW, cardH, 14);
  ctx.fill();
  ctx.strokeStyle = "#e4e4e7";
  ctx.lineWidth = 1;
  ctx.stroke();

  const metodoLabels: Record<string, string> = {
    katch_mc_ardle: "Katch-McArdle",
    mifflin_st_jeor: "Mifflin-St Jeor",
    oxford_henry: "Oxford / Henry",
  };

  ctx.fillStyle = "#71717a";
  ctx.font = `bold 14px ${fontMono}`;
  ctx.fillText("TMB (REPOSO)", tmbX + 26, rowY + 38);

  ctx.textAlign = "right";
  ctx.fillStyle = "#d97706";
  ctx.font = `600 15px ${fontSans}`;
  ctx.fillText(metodoLabels[tmb.metodo_utilizado] || tmb.metodo_utilizado, tmbX + halfW - 26, rowY + 38);
  ctx.textAlign = "left";

  ctx.fillStyle = "#18181b";
  ctx.font = `bold 54px ${fontMono}`;
  const tmbStr = tmb.tmb_kcal.toFixed(0);
  ctx.fillText(tmbStr, tmbX + 26, rowY + 114);

  const tmbW = ctx.measureText(tmbStr).width;
  ctx.fillStyle = "#71717a";
  ctx.font = `18px ${fontSans}`;
  ctx.fillText("kcal / día", tmbX + 26 + tmbW + 10, rowY + 114);

  ctx.fillStyle = "#71717a";
  ctx.font = `16px ${fontSans}`;
  ctx.fillText(
    tmb.masa_magra_kg ? `Masa magra estimada: ${tmb.masa_magra_kg} kg` : "Gasto energético basal",
    tmbX + 26,
    rowY + 172
  );

  // ==========================================
  // 5. MACRONUTRIENTES DIARIOS
  // ==========================================
  const macroY = 710;
  const macroH = 330;
  ctx.beginPath();
  ctx.fillStyle = "#fafafa";
  ctx.roundRect(pad, macroY, contentW, macroH, 16);
  ctx.fill();
  ctx.strokeStyle = "#e4e4e7";
  ctx.lineWidth = 1;
  ctx.stroke();

  const macros = getMetrics.macronutrientes;
  const totalKcal = macros.proteinas_kcal + macros.grasas_kcal + macros.carbohidratos_kcal;
  const pctProt = totalKcal > 0 ? (macros.proteinas_kcal / totalKcal) * 100 : 30;
  const pctGrasa = totalKcal > 0 ? (macros.grasas_kcal / totalKcal) * 100 : 30;
  const pctCarbs = totalKcal > 0 ? (macros.carbohidratos_kcal / totalKcal) * 100 : 40;

  ctx.fillStyle = "#18181b";
  ctx.font = `bold 18px ${fontSans}`;
  ctx.fillText("Macronutrientes diarios", pad + 28, macroY + 42);

  ctx.textAlign = "right";
  ctx.fillStyle = "#71717a";
  ctx.font = `15px ${fontMono}`;
  ctx.fillText(
    `${pctProt.toFixed(0)}% P · ${pctGrasa.toFixed(0)}% G · ${pctCarbs.toFixed(0)}% C`,
    width - pad - 28,
    macroY + 42
  );
  ctx.textAlign = "left";

  // Barra segmentada limpia
  const barX = pad + 28;
  const barY = macroY + 68;
  const barW = contentW - 56;
  const barH = 12;

  const wP = (barW * pctProt) / 100;
  const wG = (barW * pctGrasa) / 100;
  const wC = barW - wP - wG;

  ctx.fillStyle = "#3f3f46";
  ctx.beginPath();
  ctx.roundRect(barX, barY, wP - 2, barH, [6, 0, 0, 6]);
  ctx.fill();

  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(barX + wP, barY, wG - 2, barH);

  ctx.fillStyle = "#a1a1aa";
  ctx.beginPath();
  ctx.roundRect(barX + wP + wG, barY, wC, barH, [0, 6, 6, 0]);
  ctx.fill();

  // 3 columnas limpias
  const mColGap = 18;
  const mColW = (barW - mColGap * 2) / 3;
  const mCardY = macroY + 104;
  const mCardH = 196;

  const macroItems = [
    {
      label: "Proteínas",
      grams: `${macros.proteinas_g.toFixed(0)}g`,
      sub: `${(macros.proteinas_g / perfil.peso_kg).toFixed(1)} g/kg · ${macros.proteinas_kcal.toFixed(0)} kcal`,
      color: "#18181b",
    },
    {
      label: "Grasas",
      grams: `${macros.grasas_g.toFixed(0)}g`,
      sub: `${macros.grasas_kcal.toFixed(0)} kcal`,
      color: "#d97706",
    },
    {
      label: "Carbohidratos",
      grams: `${macros.carbohidratos_g.toFixed(0)}g`,
      sub: `${macros.carbohidratos_kcal.toFixed(0)} kcal`,
      color: "#52525b",
    },
  ];

  macroItems.forEach((item, i) => {
    const x = barX + i * (mColW + mColGap);
    ctx.beginPath();
    ctx.fillStyle = "#ffffff";
    ctx.roundRect(x, mCardY, mColW, mCardH, 12);
    ctx.fill();
    ctx.strokeStyle = "#e4e4e7";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#71717a";
    ctx.font = `16px ${fontSans}`;
    ctx.fillText(item.label, x + 22, mCardY + 40);

    ctx.fillStyle = item.color;
    ctx.font = `bold 46px ${fontMono}`;
    ctx.fillText(item.grams, x + 22, mCardY + 114);

    ctx.fillStyle = "#71717a";
    ctx.font = `15px ${fontMono}`;
    ctx.fillText(item.sub, x + 22, mCardY + 162);
  });

  // ==========================================
  // 6. DESGLOSE METABÓLICO (4 TARJETAS COMPACTAS)
  // ==========================================
  const detY = 1066;
  const detH = 198;
  ctx.beginPath();
  ctx.fillStyle = "#fafafa";
  ctx.roundRect(pad, detY, contentW, detH, 16);
  ctx.fill();
  ctx.strokeStyle = "#e4e4e7";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#18181b";
  ctx.font = `bold 16px ${fontSans}`;
  ctx.fillText("Desglose metabólico", pad + 28, detY + 36);

  const dGap = 16;
  const dColW = (barW - dGap * 3) / 4;
  const dCardY = detY + 56;
  const dCardH = 116;

  const detailItems = [
    {
      label: "Nuevo IMC",
      val: imc.nuevo_imc_trefethen.toFixed(1),
      sub: "Ajuste Oxford 3D",
    },
    {
      label: "Efecto TEF",
      val: `~${getMetrics.tef_estimado_kcal.toFixed(0)} kcal`,
      sub: "Digestión (~10%)",
    },
    {
      label: "Actividad",
      val: `~${getMetrics.gasto_actividad_kcal.toFixed(0)} kcal`,
      sub: "EAT + NEAT diario",
    },
    {
      label: "Grasa Relativa",
      val: imc.rfm_grasa_estimada ? `${imc.rfm_grasa_estimada}%` : "—",
      sub: "Cintura / Estatura",
    },
  ];

  detailItems.forEach((item, i) => {
    const x = barX + i * (dColW + dGap);
    ctx.beginPath();
    ctx.fillStyle = "#ffffff";
    ctx.roundRect(x, dCardY, dColW, dCardH, 10);
    ctx.fill();
    ctx.strokeStyle = "#e4e4e7";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#71717a";
    ctx.font = `14px ${fontSans}`;
    ctx.fillText(item.label, x + 16, dCardY + 32);

    ctx.fillStyle = "#18181b";
    ctx.font = `bold 26px ${fontMono}`;
    ctx.fillText(item.val, x + 16, dCardY + 72);

    ctx.fillStyle = "#a1a1aa";
    ctx.font = `12px ${fontSans}`;
    ctx.fillText(item.sub, x + 16, dCardY + 98);
  });

  // ==========================================
  // 7. PIE DISCRETO
  // ==========================================
  ctx.fillStyle = "#a1a1aa";
  ctx.font = `13px ${fontSans}`;
  ctx.textAlign = "center";
  ctx.fillText(
    "BodyIndex · Estimación referencial basada en ecuaciones OMS, Oxford e ISSN.",
    width / 2,
    height - 28
  );
  ctx.textAlign = "left";

  return canvas;
}

/**
 * Genera y descarga el resumen metabólico como archivo PNG.
 */
export async function downloadReportImage(report: CalculationReport): Promise<void> {
  const canvas = generateReportCanvas(report);
  if (!canvas) return;

  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  const sanitize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "_");
  link.download = `BodyIndex_${sanitize(report.perfil.sexo)}_${report.perfil.peso_kg}kg.png`;
  link.href = dataUrl;
  link.click();
}

/**
 * Abre el diálogo de impresión del navegador para guardar en PDF o imprimir en A4.
 */
export async function printReportDocument(report: CalculationReport): Promise<void> {
  const canvas = generateReportCanvas(report);
  if (!canvas) return;

  const dataUrl = canvas.toDataURL("image/png");

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.opacity = "0";
  iframe.style.pointerEvents = "none";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) return;

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <title>BodyIndex - Resumen Metabólico</title>
      <style>
        @page {
          size: A4 portrait;
          margin: 8mm;
        }
        * {
          box-sizing: border-box;
        }
        html, body {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          background: #ffffff;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        img {
          width: 100%;
          height: auto;
          max-height: 100vh;
          object-fit: contain;
          display: block;
          margin: 0 auto;
        }
      </style>
    </head>
    <body>
      <img id="print-sheet" src="${dataUrl}" alt="Resumen BodyIndex" />
    </body>
    </html>
  `);
  doc.close();

  const printImg = doc.getElementById("print-sheet") as HTMLImageElement;
  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (e) {
      console.error("Error al imprimir el documento:", e);
    } finally {
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 2500);
    }
  };

  if (printImg && printImg.complete) {
    setTimeout(triggerPrint, 150);
  } else if (printImg) {
    printImg.onload = () => setTimeout(triggerPrint, 150);
  } else {
    setTimeout(triggerPrint, 250);
  }
}
