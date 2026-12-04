import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = "http://localhost:8080";

function Icon({ type, size = 16 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  const icons = {
    check: (
      <svg {...common}>
        <path d="M20 6 9 17l-5-5" />
      </svg>
    ),
    book: (
      <svg {...common}>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
        <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
      </svg>
    ),
    chart: (
      <svg {...common}>
        <path d="M4 19V5" />
        <path d="M4 19h17" />
        <path d="m7 15 4-4 3 2 5-7" />
      </svg>
    ),
    tree: (
      <svg {...common}>
        <circle cx="12" cy="4" r="2" />
        <circle cx="6" cy="11" r="2" />
        <circle cx="18" cy="11" r="2" />
        <circle cx="3" cy="19" r="2" />
        <circle cx="9" cy="19" r="2" />
        <circle cx="15" cy="19" r="2" />
        <circle cx="21" cy="19" r="2" />
        <path d="M12 6v2M12 8 6 9M12 8l6 1M6 13l-3 4M6 13l3 4M18 13l-3 4M18 13l3 4" />
      </svg>
    ),
    plus: (
      <svg {...common}>
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
    trash: (
      <svg {...common}>
        <path d="M4 7h16" />
        <path d="M10 11v6M14 11v6" />
        <path d="M6 7l1 14h10l1-14" />
        <path d="M9 7V4h6v3" />
      </svg>
    ),
    spark: (
      <svg {...common}>
        <path d="m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4L12 3Z" />
        <path d="m19 16 .6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6L19 16Z" />
      </svg>
    ),
    info: (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5" />
        <path d="M12 7.5h.01" />
      </svg>
    ),
    play: (
      <svg {...common}>
        <path d="M7 4v16l13-8L7 4Z" />
      </svg>
    ),
  };

  return icons[type] || null;
}

function Intro({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2000);
    return () => clearTimeout(timer);
  }, [onDone]);

  const title = "Smart Spell Checker";

  return (
    <div className="intro">
      <div className="intro-mark">
        <Icon type="spark" size={56} />
      </div>

      <div className="intro-letters">
        {title.split("").map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            className={`intro-letter ${index > 10 ? "accent" : ""}`}
            style={{ animationDelay: `${0.04 * index}s` }}
          >
            {letter === " " ? "\u00A0" : letter}
          </span>
        ))}
      </div>

      <div className="intro-tag" style={{ animationDelay: "0.8s" }}>
        Trie-based intelligent spelling analysis
      </div>

      <div className="intro-loading" style={{ animationDelay: "1s" }}>
        <span className="intro-dot" />
        <span className="intro-dot" />
        <span className="intro-dot" />
      </div>
    </div>
  );
}

function Navigation({ page, setPage, online }) {
  const tabs = [
    ["checker", "check", "Checker"],
    ["dictionary", "book", "Dictionary"],
    ["analytics", "chart", "Analytics"],
    ["trie", "tree", "Trie"],
    ["autocomplete", "spark", "Autocomplete"],
  ];

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-row">
          <div className="brand">
            <div className="brand-mark">
              <Icon type="spark" size={30} />
            </div>
            <span className="brand-name">Smart Spell Checker</span>
          </div>

          <div className="conn-status">
            <span className={`conn-dot ${online ? "online" : "offline"}`} />
            {online ? "Backend connected" : "Backend offline"}
          </div>
        </div>

        <nav className="tabs">
          {tabs.map(([id, icon, label]) => (
            <button
              key={id}
              className={`tab ${page === id ? "active" : ""}`}
              onClick={() => setPage(id)}
            >
              <Icon type={icon} size={18} />
              {label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

function StatsStrip({ result }) {
  if (!result) return null;

  return (
    <div className="stat-strip">
      <div className="stat-cell">
        <div className="stat-value">{result.wordCount}</div>
        <div className="stat-label">Words</div>
      </div>

      <div className="stat-cell">
        <div className="stat-value">{result.characterCount}</div>
        <div className="stat-label">Characters</div>
      </div>

      <div className="stat-cell">
        <div
          className={`stat-value ${result.errorCount === 0 ? "good" : "bad"}`}
        >
          {result.errorCount}
        </div>
        <div className="stat-label">Errors</div>
      </div>

      <div className="stat-cell">
        <div className={`stat-value ${result.accuracy >= 90 ? "good" : "bad"}`}>
          {Number(result.accuracy).toFixed(0)}%
        </div>
        <div className="stat-label">Accuracy</div>
      </div>
    </div>
  );
}

function Checker({ onCheck, result, checking }) {
  const [text, setText] = useState("");
  const [selectedError, setSelectedError] = useState(null);

  const check = async () => {
    if (!text.trim()) return;

    const data = await onCheck(text);
    setSelectedError(data?.errors?.length ? data.errors[0].word : null);
  };

  const replaceWord = (oldWord, newWord) => {
    const safe = oldWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${safe}\\b`, "gi");
    setText((current) => current.replace(regex, newWord));
  };

  return (
    <>
      <div className="view-header">
        <h1 className="view-title">Check your writing</h1>
        <p className="view-sub">
          Find spelling errors and explore intelligent suggestions.
        </p>
      </div>

      <StatsStrip result={result} />

      <div className="compose-wrap">
        <section className="compose">
          <textarea
            className="editor"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Start typing or paste your text here..."
            spellCheck={false}
          />

          <hr className="compose-divider" />

          <div className="compose-toolbar">
            <span className="editor-meta">{text.length} characters</span>

            <div className="btn-row">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setText("");
                  setSelectedError(null);
                }}
                disabled={!text}
              >
                Clear
              </button>

              <button
                className="btn btn-primary"
                onClick={check}
                disabled={!text.trim() || checking}
              >
                <Icon type="check" size={17} />
                {checking ? "Checking..." : "Check text"}
              </button>
            </div>
          </div>
        </section>
      </div>

      {result && (
        <div className="results">
          {result.errors?.length === 0 ? (
            <div className="results-empty">
              <Icon type="check" size={17} /> No spelling errors found.
            </div>
          ) : (
            <div className="error-list">
              {result.errors.map((error, index) => (
                <div
                  className={`error-item ${
                    selectedError === error.word ? "selected" : ""
                  }`}
                  key={`${error.word}-${index}`}
                  onClick={() => setSelectedError(error.word)}
                >
                  <span className="error-flag" />

                  <span className="error-word">{error.word}</span>

                  <div className="suggestion-chips">
                    {error.suggestions?.length > 0 ? (
                      error.suggestions.map((suggestion, suggestionIndex) => (
                        <button
                          className="chip"
                          key={`${suggestion}-${suggestionIndex}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            replaceWord(error.word, suggestion);
                          }}
                        >
                          {suggestion}
                        </button>
                      ))
                    ) : (
                      <span className="no-suggestions">
                        No close suggestions found
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

function Dictionary() {
  const [words, setWords] = useState([]);
  const [word, setWord] = useState("");
  const [message, setMessage] = useState("");

  const loadWords = async () => {
    try {
      const response = await fetch(`${API}/dictionary`);
      const data = await response.json();
      setWords(Array.isArray(data) ? data : []);
    } catch {
      setWords([]);
    }
  };

  useEffect(() => {
    loadWords();
  }, []);

  const addWord = async () => {
    const clean = word.trim();

    if (!clean) return;

    try {
      const response = await fetch(`${API}/add-word`, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: clean,
      });

      const data = await response.json();

      setMessage(data.message || "");

      if (data.success) {
        setWord("");
        await loadWords();
      }
    } catch {
      setMessage("Could not connect to backend.");
    }
  };

  const removeWord = async (value) => {
    try {
      await fetch(`${API}/dictionary`, {
        method: "DELETE",
        headers: { "Content-Type": "text/plain" },
        body: value,
      });

      await loadWords();
    } catch {
      setMessage("Could not remove word.");
    }
  };

  const leftPage = words.filter((_, index) => index % 2 === 0);
  const rightPage = words.filter((_, index) => index % 2 !== 0);

  return (
    <>
      <div className="view-header">
        <h1 className="view-title">Personal Dictionary</h1>
        <p className="view-sub">
          Words you add here are treated as valid by the checker.
        </p>
      </div>

      <div className="add-word-row">
        <input
          className="text-input"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addWord();
          }}
          placeholder="Add a personal word..."
        />

        <button className="btn btn-primary" onClick={addWord}>
          <Icon type="plus" size={17} />
          Add
        </button>
      </div>

      {message && <div className="banner">{message}</div>}

      <div className="dict-count">
        {words.length} personal {words.length === 1 ? "word" : "words"}
      </div>

      <div className="book-wrap">
        <div className="book-cover">
          <div className="book-cover-icon">
            <Icon type="book" size={38} />
          </div>

          <div className="book-cover-title">Personal Dictionary</div>
        </div>

        <section className="book">
          {words.length === 0 ? (
            <div className="book-empty">
              <div className="empty-state-title">Your dictionary is empty</div>

              <div className="empty-state-sub">
                Add words above and they will appear in your personal
                collection.
              </div>
            </div>
          ) : (
            <>
              <div className="book-page left">
                <h3 className="book-page-title">Personal words</h3>

                {leftPage.map((value) => (
                  <div className="book-entry" key={value}>
                    <span className="book-word">{value}</span>

                    <button
                      className="remove-btn"
                      onClick={() => removeWord(value)}
                    >
                      <Icon type="trash" size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="book-page right">
                <h3 className="book-page-title">Continued</h3>

                {rightPage.length > 0 ? (
                  rightPage.map((value) => (
                    <div className="book-entry" key={value}>
                      <span className="book-word">{value}</span>

                      <button
                        className="remove-btn"
                        onClick={() => removeWord(value)}
                      >
                        <Icon type="trash" size={15} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="book-empty">More words will appear here.</div>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}

/* Build the trie from the first N letter-insertions only,
   so the tree grows one letter at a time. */
function buildTrie(steps) {
  const root = { char: "ROOT", children: {}, end: false };
  const cursors = {};

  steps.forEach(({ word, index, last }) => {
    const parent = index === 0 ? root : cursors[word];
    const char = word[index];

    if (!parent.children[char]) {
      parent.children[char] = { char, children: {}, end: false };
    }

    const node = parent.children[char];
    if (last) node.end = true;
    cursors[word] = node;
  });

  return root;
}

function TrieNode({ node }) {
  const children = Object.values(node.children);

  return (
    <li>
      <div
        className={`trie-tree-node ${node.end ? "ok" : ""} ${
          node.char === "ROOT" ? "root" : ""
        }`}
      >
        {node.char}

        {node.end && node.char !== "ROOT" && (
          <span className="trie-badge">✓</span>
        )}
      </div>

      {children.length > 0 && (
        <ul>
          {children.map((child) => (
            <TrieNode key={child.char} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
}

function TrieView({ lastText }) {
  const start = lastText || "hi everyone";

  const [input, setInput] = useState(start);
  const [built, setBuilt] = useState(start);
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);

  const uniqueWords = useMemo(
    () => [...new Set(built.toLowerCase().match(/[a-z]+/g) || [])],
    [built],
  );

  // every letter of every word, in order
  const sequence = useMemo(
    () =>
      uniqueWords.flatMap((word) =>
        word.split("").map((_, index) => ({
          word,
          index,
          last: index === word.length - 1,
        })),
      ),
    [uniqueWords],
  );

  // reveal one letter at a time
  useEffect(() => {
    setStep(0);
    if (sequence.length === 0) return;

    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setStep(i);
      if (i >= sequence.length) clearInterval(timer);
    }, 450);

    return () => clearInterval(timer);
  }, [sequence, run]);

  const root = useMemo(
    () => buildTrie(sequence.slice(0, step)),
    [sequence, step],
  );

  const build = () => {
    setBuilt(input);
    setRun((r) => r + 1);
  };

  return (
    <>
      <div className="view-header">
        <h1 className="view-title">Trie Visualizer</h1>
        <p className="view-sub">
          Watch each word get stored one letter at a time through shared
          prefixes.
        </p>
      </div>

      <div className="trie-search">
        <div className="trie-search-row">
          <input
            className="text-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") build();
            }}
            placeholder="Type a word or sentence..."
          />

          <button className="btn btn-primary" onClick={build}>
            <Icon type="play" size={16} />
            Build
          </button>
        </div>
      </div>

      {uniqueWords.length > 0 && (
        <div className="trie-recent">
          <div className="trie-recent-label">Words being inserted</div>

          <div className="trie-recent-chips">
            {uniqueWords.map((word) => (
              <span className="chip" key={word}>
                {word}
              </span>
            ))}
          </div>
        </div>
      )}

      <section className="trie-panel">
        <div className="trie-legend">
          <div className="trie-legend-item">
            <span className="trie-legend-swatch" />
            Character node
          </div>

          <div className="trie-legend-item">
            <span className="trie-legend-swatch ok" />
            Complete word
          </div>
        </div>

        {uniqueWords.length === 0 ? (
          <div className="trie-empty">
            Enter a word or sentence and press Build.
          </div>
        ) : (
          <ul className="trie-tree">
            <TrieNode node={root} />
          </ul>
        )}
      </section>
    </>
  );
}

function Analytics() {
  const [stats, setStats] = useState({
    totalChecks: 0,
    totalWords: 0,
    totalErrors: 0,
    averageAccuracy: 0,
  });

  const loadStats = async () => {
    try {
      const response = await fetch(`${API}/stats`);
      const data = await response.json();
      setStats(data);
    } catch {
      // keep current values if backend is unavailable
    }
  };

  useEffect(() => {
    loadStats();
    const timer = setInterval(loadStats, 1500);
    return () => clearInterval(timer);
  }, []);

  const accuracy = Math.min(
    100,
    Math.max(0, Number(stats.averageAccuracy) || 0),
  );

  const circumference = 2 * Math.PI * 90;
  const offset = circumference - (accuracy / 100) * circumference;

  const errorPct =
    stats.totalWords > 0
      ? Math.min(100, (stats.totalErrors / stats.totalWords) * 100)
      : 0;

  const correctPct =
    stats.totalWords > 0
      ? Math.min(
          100,
          ((stats.totalWords - stats.totalErrors) / stats.totalWords) * 100,
        )
      : 0;

  return (
    <>
      <div className="view-header">
        <h1 className="view-title">Writing Analytics</h1>
        <p className="view-sub">
          A running overview of your spell-checking activity.
        </p>
      </div>

      <div className="analytics-grid">
        <div className="stat-cell">
          <div className="stat-value">{stats.totalChecks}</div>
          <div className="stat-label">Checks</div>
        </div>

        <div className="stat-cell">
          <div className="stat-value">{stats.totalWords}</div>
          <div className="stat-label">Words checked</div>
        </div>

        <div className="stat-cell">
          <div
            className={`stat-value ${stats.totalErrors === 0 ? "good" : "bad"}`}
          >
            {stats.totalErrors}
          </div>
          <div className="stat-label">Errors found</div>
        </div>
      </div>

      <section className="gauge-wrap">
        <div className="gauge-figure">
          <svg width="220" height="220" viewBox="0 0 220 220">
            <circle
              cx="110"
              cy="110"
              r="90"
              fill="none"
              stroke="var(--bg-card-sunken)"
              strokeWidth="14"
            />

            <circle
              cx="110"
              cy="110"
              r="90"
              fill="none"
              stroke="var(--maroon)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 110 110)"
              style={{ transition: "stroke-dashoffset 0.7s ease" }}
            />
          </svg>

          <div className="gauge-center">
            <div className="gauge-value">{accuracy.toFixed(0)}%</div>
            <div className="gauge-caption-label">average accuracy</div>
          </div>
        </div>

        <div className="gauge-note">
          <strong>Accuracy overview</strong>
          <br />
          This measures the percentage of words that were accepted during your
          checks.
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">Error overview</div>
        </div>

        <div className="panel-body">
          <div className="bar-row">
            <span className="bar-label">Errors</span>

            <div className="bar-track">
              <div
                className="bar-fill errors"
                style={{ width: `${errorPct}%` }}
              />
            </div>

            <span className="bar-value">{stats.totalErrors}</span>
          </div>

          <div className="bar-row">
            <span className="bar-label">Correct</span>

            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${correctPct}%` }} />
            </div>

            <span className="bar-value">
              {Math.max(0, stats.totalWords - stats.totalErrors)}
            </span>
          </div>
        </div>
      </section>
    </>
  );
}

function Autocomplete() {
  const [prefix, setPrefix] = useState("");
  const [matched, setMatched] = useState(0);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");

  const clean = prefix.toLowerCase().replace(/[^a-z]/g, "");

  // ask the C++ trie for words starting with the prefix
  useEffect(() => {
    if (!clean) {
      setMatched(0);
      setResults([]);
      setError("");
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`${API}/autocomplete?prefix=${clean}`);
        const data = await response.json();

        setMatched(data.matched || 0);
        setResults(Array.isArray(data.words) ? data.words : []);
        setError("");
      } catch {
        setError("Could not connect to backend.");
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [clean]);

  return (
    <>
      <div className="view-header">
        <h1 className="view-title">Autocomplete</h1>
        <p className="view-sub">
          Type the start of a word and the trie finds every word below it.
        </p>
      </div>

      <div className="ac-search">
        <input
          className="text-input"
          value={prefix}
          onChange={(e) => setPrefix(e.target.value)}
          placeholder="Type a prefix, like ap..."
          autoFocus
        />
      </div>

      {clean && (
        <div className="ac-path">
          <span className="ac-path-label">Path in trie</span>
          <span className="ac-node root">ROOT</span>
          {clean.split("").map((ch, i) => (
            <span className="ac-step" key={`${ch}-${i}`}>
              <span className="ac-arrow">→</span>
              <span className={`ac-node ${i < matched ? "ok" : "fail"}`}>
                {ch}
              </span>
            </span>
          ))}
        </div>
      )}

      <section className="ac-panel">
        {error ? (
          <div className="ac-empty">{error}</div>
        ) : !clean ? (
          <div className="ac-empty">
            Start typing to see suggestions from your dictionary.
          </div>
        ) : results.length === 0 ? (
          <div className="ac-empty">
            No words start with "{clean}". The path breaks at letter{" "}
            {matched + 1}.
          </div>
        ) : (
          <>
            <div className="ac-count">
              {results.length}
              {results.length === 30 ? "+" : ""}{" "}
              {results.length === 1 ? "word" : "words"} start with "{clean}"
            </div>

            <div className="ac-results">
              {results.map((word) => (
                <button
                  className="chip ac-chip"
                  key={word}
                  onClick={() => setPrefix(word)}
                >
                  <strong>{clean}</strong>
                  {word.slice(clean.length)}
                </button>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
}

function AboutSidebar({ open, setOpen, goTo }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  return (
    <>
      {open && (
        <div className="sidebar-backdrop" onClick={() => setOpen(false)} />
      )}

      <aside className={`sidebar ${open ? "open" : ""}`}>
        <button
          className="sidebar-handle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle about panel"
        >
          <Icon type="info" size={24} />
          <span className="sidebar-handle-text">About</span>
        </button>

        <div className="sidebar-panel">
          <div className="sidebar-inner">
            <h2 className="about-title">About this project</h2>

            <p className="about-text">
              Smart Spell Checker is a spelling tool built around a Trie data
              structure. The front end is React and the back end is a C++
              server.
            </p>

            <h3 className="about-heading">The idea</h3>
            <p className="about-text">
              Every dictionary word is stored in a Trie, a tree where words
              share their starting letters. To check a word, the server follows
              its letters down the tree. If it ends on a marked node, the word
              is spelled correctly. If not, it finds close words using edit
              distance and offers them as suggestions.
            </p>

            <h3 className="about-heading">What is inside</h3>
            <ul className="about-list">
              <li>
                <strong>Checker</strong>: finds errors and suggests fixes
              </li>
              <li>
                <strong>Dictionary</strong>: add your own words
              </li>
              <li>
                <strong>Analytics</strong>: accuracy across your checks
              </li>
              <li>
                <strong>Trie</strong>: watch a trie grow letter by letter
              </li>
              <li>
                <strong>Autocomplete</strong>: every word for a prefix
              </li>
            </ul>

            <h3 className="about-heading">Built with</h3>
            <p className="about-text">React, C++ and cpp-httplib</p>

            <button className="about-btn" onClick={() => goTo("trie")}>
              See the Trie visualizer
            </button>

            <a
              className="about-link"
              href="https://en.wikipedia.org/wiki/Trie"
              target="_blank"
              rel="noreferrer"
            >
              Want to know more about Tries? →
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}

function App() {
  const [introVisible, setIntroVisible] = useState(true);
  const [page, setPage] = useState("checker");
  const [online, setOnline] = useState(false);
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [lastText, setLastText] = useState("hi everyone");
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(`${API}/stats`, {
          signal: AbortSignal.timeout(1000),
        });
        setOnline(response.ok);
      } catch {
        setOnline(false);
      }
    };

    checkBackend();
    const timer = setInterval(checkBackend, 3000);
    return () => clearInterval(timer);
  }, []);

  const checkText = async (text) => {
    setChecking(true);
    setLastText(text);

    try {
      const response = await fetch(`${API}/check`, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: text,
      });

      if (!response.ok) throw new Error("Request failed");

      const data = await response.json();

      setResult(data);
      setOnline(true);

      return data;
    } catch {
      setOnline(false);

      const fallback = {
        wordCount: 0,
        characterCount: text.length,
        errorCount: 0,
        accuracy: 0,
        errors: [],
      };

      setResult(fallback);

      return fallback;
    } finally {
      setChecking(false);
    }
  };

  if (introVisible) {
    return <Intro onDone={() => setIntroVisible(false)} />;
  }

  return (
    <div className="app">
      <AboutSidebar
        open={aboutOpen}
        setOpen={setAboutOpen}
        goTo={(id) => {
          setPage(id);
          setAboutOpen(false);
        }}
      />

      <Navigation page={page} setPage={setPage} online={online} />

      <main className="shell">
        {!online && (
          <div className="banner">
            Backend is not connected. Start the C++ server before checking text.
          </div>
        )}

        {page === "checker" && (
          <Checker onCheck={checkText} result={result} checking={checking} />
        )}

        {page === "dictionary" && <Dictionary />}

        {page === "analytics" && <Analytics />}

        {page === "trie" && <TrieView lastText={lastText} />}

        {page === "autocomplete" && <Autocomplete />}
      </main>
    </div>
  );
}

export default App;
