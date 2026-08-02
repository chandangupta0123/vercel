const API_URL = import.meta.env.VITE_API_URL || '';

async function apiPost(path, body) {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error || `Server error: ${res.status}` };
    return data;
  } catch (e) {
    return { error: `Network error: ${e.message}` };
  }
}

export async function fetchProblems() {
  const res = await fetch(`${API_URL}/api/problems`);
  return res.json();
}

export async function fetchProblem(id) {
  const res = await fetch(`${API_URL}/api/problems/${id}`);
  return res.json();
}

export async function executeCode(code, tests) {
  return apiPost('/api/execute', { code, tests });
}

export async function getOverview(title, statement) {
  return apiPost('/api/ai/overview', { title, statement });
}

export async function getSolution(title, statement) {
  return apiPost('/api/ai/solution', { title, statement });
}

export async function askTutor(title, statement, history) {
  return apiPost('/api/ai/tutor', { title, statement, history });
}

export async function interviewChat(topic, difficulty, history, maxQuestions = 4) {
  return apiPost('/api/ai/interview', { topic, difficulty, history, maxQuestions });
}

export async function getReview(transcript, topic, difficulty) {
  return apiPost('/api/ai/review', { transcript, topic, difficulty });
}
