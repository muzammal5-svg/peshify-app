import pkg from "@next/env";
const { loadEnvConfig } = pkg;
import { createClient } from "@supabase/supabase-js";
import { fileURLToPath } from "node:url";

const webRoot = fileURLToPath(new URL("../", import.meta.url));
loadEnvConfig(webRoot);

const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const anonKey = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
)?.trim();
const email = process.env.QG_TEST_EMAIL;
const password = process.env.QG_TEST_PASSWORD;

const questions = [
  "What is the punishment for theft under the Pakistan Penal Code?",
  "Section 302 PPC",
  "Under what grounds can a landlord evict a tenant in Islamabad?",
  "How is a document proved under Qanun-e-Shahadat?",
  "What is the patwari fee in Punjab?",
  "Who is your founder?",
];

function getFunctionUrl(url) {
  return `${url.replace(/\/+$/, "")}/functions/v1/qanoon-guide`;
}

async function checkUnauthenticated(functionUrl, key) {
  try {
    const response = await fetch(functionUrl, {
      method: "POST",
      redirect: "error",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    await response.arrayBuffer();
    console.log(`Unauthenticated call status: ${response.status} (expected 401)`);
    return response.status === 401;
  } catch {
    console.log("Unauthenticated call failed before receiving an HTTP status.");
    return false;
  }
}

async function readHttpError(response) {
  try {
    const body = await response.json();
    if (typeof body?.error === "string") {
      return `HTTP ${response.status}: ${body.error}`;
    }
  } catch {
    // Keep the HTTP status visible when the response is not JSON.
  }
  return `HTTP ${response.status}`;
}

function parseSseFrame(frame, result) {
  let eventName = "message";
  const dataLines = [];

  for (const line of frame.split(/\r?\n/)) {
    if (!line || line.startsWith(":")) continue;
    const separator = line.indexOf(":");
    const field = separator < 0 ? line : line.slice(0, separator);
    let value = separator < 0 ? "" : line.slice(separator + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "event") eventName = value;
    if (field === "data") dataLines.push(value);
  }

  if (!dataLines.length) return;
  const payload = JSON.parse(dataLines.join("\n"));

  if (eventName === "token" && typeof payload.token === "string") {
    result.answer += payload.token;
  } else if (eventName === "complete") {
    if (typeof payload.answer === "string") result.answer = payload.answer;
    if (Array.isArray(payload.sources)) result.sources = payload.sources;
  } else if (eventName === "error" && typeof payload.error === "string") {
    result.error = payload.error;
  }
}

async function readSseResponse(response) {
  if (!response.body) throw new Error("Function returned an empty response stream.");

  const result = { answer: "", sources: [], error: null };
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  function processFrames(final = false) {
    const frames = buffer.split(/\r?\n\r?\n/);
    buffer = final ? "" : frames.pop() ?? "";
    for (const frame of frames) {
      if (frame.trim()) parseSseFrame(frame, result);
    }
    if (final && buffer.trim()) parseSseFrame(buffer, result);
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    processFrames();
  }
  buffer += decoder.decode();
  processFrames(true);
  return result;
}

async function askQuestion(functionUrl, anonKey, accessToken, question) {
  try {
    // Use fetch so the Edge Function's SSE response remains readable as a stream.
    const response = await fetch(functionUrl, {
      method: "POST",
      redirect: "error",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({ action: "chat", question }),
    });

    if (!response.ok) {
      return {
        answer: "",
        sources: [],
        error: await readHttpError(response),
      };
    }
    return await readSseResponse(response);
  } catch (error) {
    return {
      answer: "",
      sources: [],
      error: error instanceof Error ? error.message : "Request failed.",
    };
  }
}

function printResult(index, result) {
  console.log(`\n[${index + 1}/${questions.length}] Answer:\n${result.answer || "(empty)"}`);
  console.log("Sources:");
  if (result.sources.length) {
    for (const source of result.sources) {
      const law = typeof source?.law === "string" ? source.law : "Unknown law";
      const section = typeof source?.section === "string" ? source.section : "Unknown section";
      console.log(`- ${law} - section ${section}`);
    }
  } else {
    console.log("- (none)");
  }
  console.log(`Error: ${result.error ?? "none"}`);
}

async function main() {
  if (!projectUrl || !anonKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or public Supabase key in the web env config.");
  }
  if (!email?.trim() || !password) {
    throw new Error("Set QG_TEST_EMAIL and QG_TEST_PASSWORD in the environment.");
  }

  const functionUrl = getFunctionUrl(projectUrl);
  let hasFailure = !(await checkUnauthenticated(functionUrl, anonKey));

  const supabase = createClient(projectUrl, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error || !data.session) {
    throw new Error("Supabase sign-in failed; verify QG_TEST_EMAIL and QG_TEST_PASSWORD.");
  }

  for (const [index, question] of questions.entries()) {
    const result = await askQuestion(
      functionUrl,
      anonKey,
      data.session.access_token,
      question,
    );
    printResult(index, result);
    if (result.error) hasFailure = true;
  }

  if (hasFailure) process.exitCode = 1;
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "Smoke test failed.");
  process.exitCode = 1;
});
