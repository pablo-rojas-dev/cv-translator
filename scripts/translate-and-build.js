import fs from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pipeline, env } from "@huggingface/transformers";
import cliProgress from "cli-progress";
import header from '../data/header.json' with { type: "json" };

const PROJECT_ROOT = process.cwd();

const LANG_CODES = {
  es: "spa_Latn",
  en: "eng_Latn",
};

const SECTION_TITLE_MAP = {
  "Sobre mí": "About me",
  "Habilidades técnicas": "Technical skills",
  "Experiencia": "Experience",
  "Proyectos": "Projects",
  "Projects": "Proyectos",
  "Logros": "Achievements",
  "Educación": "Education",
  "Educación y certificados": "Education and certificates",
  "Certificados": "Certificates",
};

const DEFAULT_IGNORE_KEYS = new Set([
  "url",
  "organization",
  "tech-used",
]);

const DEFAULT_IGNORE_PATHS = [
  /^skills\.items\.\d+\.items\.\d+$/,      // No traducir items dentro de skills
  /^projects\.items\.\d+\.tech-used$/,     // No traducir tech-used en projects
  /^projects\.items\.\d+\.name$/           // No traducir name en projects
];

function getArg(name, fallback = null) {
  const index = process.argv.indexOf(`--${name}`);
  return index !== -1 ? process.argv[index + 1] : fallback;
}

function hasFlag(name) {
  return process.argv.includes(`--${name}`);
}

function parseIgnoredKeys() {
  const raw = getArg("ignore", "");
  return new Set([
    ...DEFAULT_IGNORE_KEYS,
    ...raw.split(",").map(x => x.trim()).filter(Boolean),
  ]);
}

function shouldIgnore({ key, pathValue, ignoredKeys }) {
  if (ignoredKeys.has(key)) return true;
  return DEFAULT_IGNORE_PATHS.some(regex => regex.test(pathValue));
}

function isUrlLike(value) {
  return /^(https?:\/\/|www\.|[\w.-]+\.[a-z]{2,})(\/.*)?$/i.test(value.trim());
}

function isDateLike(value) {
  const text = value.trim();

  const months = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Setiembre", "Octubre",
    "Noviembre", "Diciembre"
  ];

  const monthPattern = months.join("|");

  return (
    /^\d{4}$/.test(text) ||
    new RegExp(`^(${monthPattern})\\s+\\d{4}$`, "i").test(text) ||
    new RegExp(`^(${monthPattern})\\s+\\d{4}\\s+[—-]\\s+(${monthPattern})\\s+\\d{4}$`, "i").test(text) ||
    new RegExp(`^(${monthPattern})\\s+\\d{4}\\s+[—-]\\s+Presente$`, "i").test(text)
  );
}

function translateDateLike(value) {
  if (!isDateLike(value)) return null;

  const monthMap = {
    Enero: "January",
    Febrero: "February",
    Marzo: "March",
    Abril: "April",
    Mayo: "May",
    Junio: "June",
    Julio: "July",
    Agosto: "August",
    Septiembre: "September",
    Setiembre: "September",
    Octubre: "October",
    Noviembre: "November",
    Diciembre: "December",
    Presente: "Present",
  };

  return value.replace(
    /Enero|Febrero|Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Setiembre|Octubre|Noviembre|Diciembre|Presente/gi,
    match => {
      const normalized = match.charAt(0).toUpperCase() + match.slice(1).toLowerCase();
      return monthMap[normalized] ?? match;
    }
  );
}

function shouldTranslateString({ value, key, pathValue, ignoredKeys }) {
  if (!value.trim()) return false;
  if (isUrlLike(value)) return false;
  if (translateSectionTitle(value)) return false;
  if (isDateLike(value)) return false;
  if (shouldIgnore({ key, pathValue, ignoredKeys })) return false;

  return true;
}

function translateSectionTitle(value) {
  return SECTION_TITLE_MAP[value] ?? null;
}

async function translateText(translator, text, from, to) {
  const forced = translateSectionTitle(text);
  if (forced) return forced;

  if (!text.trim()) return text;
  if (isUrlLike(text)) return text;

  const result = await translator(text, {
    src_lang: LANG_CODES[from],
    tgt_lang: LANG_CODES[to],
  });

  return result?.[0]?.translation_text ?? text;
}

async function translateJson(value, context) {
  const {
    translator,
    from,
    to,
    ignoredKeys,
    currentPath = "",
    progressBar,
    progressState,
  } = context;

  if (Array.isArray(value)) {
    const translatedArray = [];

    for (let i = 0; i < value.length; i++) {
      translatedArray.push(
        await translateJson(value[i], {
          ...context,
          currentPath: `${currentPath}.${i}`.replace(/^\./, ""),
        })
      );
    }

    return translatedArray;
  }

  if (value && typeof value === "object") {
    const translatedObject = {};

    for (const [key, childValue] of Object.entries(value)) {
      const pathValue = `${currentPath}.${key}`.replace(/^\./, "");

      if (key === "lang") {
        translatedObject[key] = to;
        continue;
      }

      if (
        typeof childValue === "string" &&
        shouldIgnore({ key, pathValue, ignoredKeys })
      ) {
        translatedObject[key] = childValue;
        continue;
      }

      translatedObject[key] = await translateJson(childValue, {
        ...context,
        currentPath: pathValue,
      });
    }

    return translatedObject;
  }
  
  if (typeof value === "string") {
    const key = currentPath.split(".").at(-1) ?? "";
    const shouldTranslate = shouldTranslateString({
      value,
      key,
      pathValue: currentPath,
      ignoredKeys,
    });

    if (!shouldTranslate) {
      return translateSectionTitle(value) ?? translateDateLike(value) ?? value;
    }

    console.log(`Traduciendo: ${value.slice(0, 40)}...`);

    const translated = await translateText(
      translator,
      value,
      from,
      to
    );

    progressState.current++;
    progressBar.update(progressState.current);

    return translated;
  }

  return value;
}

function countTranslatableStrings(value, context = {}) {
  const {
    ignoredKeys,
    currentPath = "",
    currentKey = "",
  } = context;

  if (Array.isArray(value)) {
    return value.reduce((count, item, index) => {
      return count + countTranslatableStrings(item, {
        ignoredKeys,
        currentPath: `${currentPath}.${index}`.replace(/^\./, ""),
        currentKey: String(index),
      });
    }, 0);
  }

  if (value && typeof value === "object") {
    return Object.entries(value).reduce((count, [key, childValue]) => {
      const pathValue = `${currentPath}.${key}`.replace(/^\./, "");

      return count + countTranslatableStrings(childValue, {
        ignoredKeys,
        currentPath: pathValue,
        currentKey: key,
      });
    }, 0);
  }

  if (typeof value === "string") {
    return shouldTranslateString({
      value,
      key: currentKey,
      pathValue: currentPath,
      ignoredKeys,
    })
      ? 1
      : 0;
  }

  return 0;
}

const toKebabCase = str =>
  String(str || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-_]/g, '')
    .replace(/[_\s]+/g, '-');

function compileTypst(lang) {
  const userName = toKebabCase(header.name)

  const outputPdf = path.join(PROJECT_ROOT, "output", `cv-${userName}-${lang}.pdf`);

  const result = spawnSync(
    "typst",
    ["compile", "main.typ", outputPdf, "--input", `lang=${lang}`],
    { stdio: "inherit" }
  );

  if (result.status !== 0) {
    throw new Error(`Typst falló al compilar el documento en idioma: ${lang}`);
  }

  console.log(`PDF generado en: ${outputPdf}`);
}

async function main() {
  const from = getArg("from", "es");
  const to = getArg("to", "en");
  const compile = hasFlag("compile");
  const ignoredKeys = parseIgnoredKeys();

  if (!LANG_CODES[from] || !LANG_CODES[to]) {
    throw new Error(`Idioma no soportado. Usa uno de: ${Object.keys(LANG_CODES).join(", ")}`);
  }

  const inputPath = path.join(PROJECT_ROOT, "data", from, "data.json");
  const outputDir = path.join(PROJECT_ROOT, "data", to);
  const outputPath = path.join(outputDir, "data.json");

  const raw = await fs.readFile(inputPath, "utf-8");
  const json = JSON.parse(raw);

  console.log(`Traduciendo ${inputPath} → ${outputPath}`);

  env.allowLocalModels = false;

  console.log("Cargando modelo NLLB-200...");
  console.log("[Note] La primera ejecución puede tardar varios minutos. Si no aparece la barra todavía, el modelo sigue descargando o cargando.");
  
  let translator;

  try {
    translator = await pipeline(
      "translation",
      "Xenova/nllb-200-distilled-600M",
      {
        dtype: "q8",
      }
    );
  } catch (error) {
    console.log("Fallback a fp32...");

    translator = await pipeline(
      "translation",
      "Xenova/nllb-200-distilled-600M",
      {
        dtype: "fp32",
      }
    );
  }

  const totalStrings = countTranslatableStrings(json, {
    ignoredKeys,
  });

  const progressBar = new cliProgress.SingleBar({
    format:
      "Traduciendo |{bar}| {percentage}% | {value}/{total} textos",
  }, cliProgress.Presets.shades_classic);

  console.log(`Total de textos a traducir: ${totalStrings}`);
  progressBar.start(totalStrings, 0);

  const progressState = {
    current: 0,
  };

  const translated = await translateJson(json, {
    translator,
    from,
    to,
    ignoredKeys,
    progressBar,
    progressState,
  });

  await fs.mkdir(outputDir, { recursive: true });

  const outputJson = JSON.stringify(translated, null, 2);

  await fs.writeFile(
    outputPath,
    outputJson,
    {
      encoding: "utf-8",
      flag: "w",
    }
  );

  progressBar.update(totalStrings);
  progressBar.stop();

  console.log("JSON guardado correctamente.");
  
  console.log(`JSON generado en: ${outputPath}`);

  if (compile) {
    compileTypst(from);
    compileTypst(to);
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});