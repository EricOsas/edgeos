const CHAT_GREETINGS = [
  "What strategy are we testing today?",
  "Describe your hypothesis or paste setup rules.",
  "What edge are we examining right now?",
  "Bring a thesis, let us test its assumptions.",
  "What market regime are you targeting?",
  "Let us inspect the edge, risks, and failure modes.",
  "Describe your setup. I will find the flaws.",
  "What parameters or rules should we evaluate?",
  "Ready to audit a strategy? State your premise.",
  "What trading thesis are we challenging?",
  "Let us break down your entry and exit rules.",
  "What is the regime and what invalidates it?",
  "Describe your setup and expected conditions.",
  "Ready to review your strategy hypothesis?",
  "What mechanics are we analyzing today?"
];
function getRandomGreeting() { return CHAT_GREETINGS[Math.floor(Math.random()*CHAT_GREETINGS.length)]; }
function randomizeGreeting() {
  const el = document.querySelector(".chat-greeting");
  if (el) el.textContent = getRandomGreeting();
}
