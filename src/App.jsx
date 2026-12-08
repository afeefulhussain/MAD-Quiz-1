import { useEffect, useId, useRef, useState } from "react";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase.js";

const COLLECTION_NAME = "quiz1_submissions";

function formatTimestamp(date) {
  if (!date) return "Just now";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function StatusIcon({ type }) {
  if (type === "success") {
    return (
      <svg
        aria-hidden="true"
        className="inline-icon"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.2 7.25a1 1 0 0 1-1.42 0l-3.8-3.825a1 1 0 1 1 1.42-1.409l3.09 3.11 6.49-6.535a1 1 0 0 1 1.414-.005Z"
          clipRule="evenodd"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="inline-icon"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-11a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 7Zm0 7.25a.875.875 0 1 0 0-1.75.875.875 0 0 0 0 1.75Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function App() {
  const nameInputId = useId();
  const nameErrorId = useId();
  const submissionsHeadingId = useId();

  const formRef = useRef(null);
  const nameInputRef = useRef(null);
  const hasInteractedRef = useRef(false);
  const hasBlurredRef = useRef(false);
  const announceTimerRef = useRef(null);
  const errorAnnouncedRef = useRef(false);

  const [name, setName] = useState("");
  const [nameInvalid, setNameInvalid] = useState(false);
  const [errorAnnouncement, setErrorAnnouncement] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(isFirebaseConfigured);
  const [listError, setListError] = useState("");

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setIsLoadingList(false);
      return undefined;
    }

    const submissionsQuery = query(
      collection(db, COLLECTION_NAME),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      submissionsQuery,
      (snapshot) => {
        const rows = snapshot.docs.map((docSnap) => {
          const data = docSnap.data({ serverTimestamps: "estimate" });
          return {
            id: docSnap.id,
            name: typeof data.name === "string" ? data.name : "Unnamed",
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null,
          };
        });
        setSubmissions(rows);
        setListError("");
        setIsLoadingList(false);
      },
      (error) => {
        setListError(
          error?.message || "Unable to read live submissions from Firestore."
        );
        setIsLoadingList(false);
      }
    );

    return () => {
      unsubscribe();
      clearTimeout(announceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    return () => clearTimeout(announceTimerRef.current);
  }, []);

  const supportsUserInvalid = () =>
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("selector(:user-invalid)");

  const syncInputValidationState = (el, { announce = false } = {}) => {
    if (!el) return;

    const invalid = supportsUserInvalid()
      ? el.matches(":user-invalid")
      : (hasBlurredRef.current && hasInteractedRef.current && !el.validity.valid);

    setNameInvalid(invalid);

    if (invalid) {
      if (announce && !errorAnnouncedRef.current) {
        errorAnnouncedRef.current = true;
        clearTimeout(announceTimerRef.current);
        setErrorAnnouncement("");
        announceTimerRef.current = setTimeout(() => {
          setErrorAnnouncement("Name: Please enter your name.");
        }, 500);
      }
    } else {
      errorAnnouncedRef.current = false;
      clearTimeout(announceTimerRef.current);
      setErrorAnnouncement("");
    }
  };

  const handleNameChange = (event) => {
    const el = event.target;
    const nextValue = el.value;
    hasInteractedRef.current = true;

    if (nextValue.length > 0 && nextValue.trim().length === 0) {
      el.setCustomValidity("Please enter your name.");
    } else {
      el.setCustomValidity("");
    }

    setName(nextValue);
    if (feedback?.type === "error") {
      setFeedback(null);
    }

    if (nameInvalid || hasBlurredRef.current) {
      syncInputValidationState(el, { announce: false });
    }
  };

  const handleNameBlur = (event) => {
    hasBlurredRef.current = true;
    syncInputValidationState(event.target, { announce: true });
  };

  const handleNameInvalid = (event) => {
    event.preventDefault();
    hasInteractedRef.current = true;
    hasBlurredRef.current = true;
    errorAnnouncedRef.current = true;
    syncInputValidationState(event.target, { announce: false });
    event.target.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const inputEl = nameInputRef.current;
    const trimmedName = name.trim();

    if (!trimmedName) {
      if (inputEl) {
        inputEl.setCustomValidity(
          name.length > 0 ? "Please enter your name." : ""
        );
        hasInteractedRef.current = true;
        hasBlurredRef.current = true;
        inputEl.checkValidity();
        syncInputValidationState(inputEl, { announce: false });
        inputEl.focus();
      }
      return;
    }

    if (!isFirebaseConfigured) {
      setFeedback({
        type: "error",
        text: "Firebase is not configured yet. Add your Web App credentials in src/firebase.js (or .env).",
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      await addDoc(collection(db, COLLECTION_NAME), {
        name: trimmedName,
        createdAt: serverTimestamp(),
      });

      hasInteractedRef.current = false;
      hasBlurredRef.current = false;
      errorAnnouncedRef.current = false;
      clearTimeout(announceTimerRef.current);
      setErrorAnnouncement("");

      if (inputEl) {
        inputEl.setCustomValidity("");
      }
      formRef.current?.reset();
      setName("");
      setNameInvalid(false);

      setFeedback({
        type: "success",
        text: `Saved "${trimmedName}" to Firestore.`,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        text: error?.message || "Failed to save name to Firestore.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page">
      <div className="card">
        <header className="card-header">
          <h1>MAD Quiz 1</h1>
          <p className="subtitle">
            Submit your name to Google Cloud Firestore.
          </p>
        </header>

        <form ref={formRef} className="entry-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor={nameInputId}>
              Name <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              ref={nameInputRef}
              id={nameInputId}
              name="name"
              type="text"
              value={name}
              onChange={handleNameChange}
              onBlur={handleNameBlur}
              onInvalid={handleNameInvalid}
              className={!supportsUserInvalid() && nameInvalid ? "user-invalid-fallback" : undefined}
              placeholder="Enter your full name"
              autoComplete="name"
              enterKeyHint="done"
              maxLength={100}
              required
              aria-invalid={nameInvalid ? "true" : "false"}
              aria-describedby={nameInvalid ? nameErrorId : undefined}
            />
            <div id={nameErrorId} className="error-msg">
              <StatusIcon type="error" />
              <span>Error: Please enter your name.</span>
            </div>
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </form>

        <div className="visually-hidden" aria-live="polite">
          {errorAnnouncement}
        </div>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`status-banner status-${feedback.type}`}
          >
            <StatusIcon type={feedback.type} />
            <span>{feedback.text}</span>
          </div>
        )}

        <section
          className="submissions"
          aria-labelledby={submissionsHeadingId}
        >
          <div className="submissions-header">
            <h2 id={submissionsHeadingId}>Saved Names</h2>
            {isFirebaseConfigured && !isLoadingList && !listError && (
              <span className="count-badge">{submissions.length}</span>
            )}
          </div>

          {!isFirebaseConfigured ? (
            <p className="empty-state">
              Waiting for Firebase config in <code>src/firebase.js</code> (or{" "}
              <code>.env</code>) to connect to <code>{COLLECTION_NAME}</code>.
            </p>
          ) : isLoadingList ? (
            <p className="empty-state">Loading live submissions…</p>
          ) : listError ? (
            <p className="list-error" role="status">
              <StatusIcon type="error" />
              <span>{listError}</span>
            </p>
          ) : submissions.length === 0 ? (
            <p className="empty-state">
              No submissions yet. Submit a name above to see it live.
            </p>
          ) : (
            <ul className="submission-list" role="list">
              {submissions.map((item) => (
                <li key={item.id} className="submission-item">
                  <span className="submission-name">{item.name}</span>
                  <span className="submission-time">
                    {formatTimestamp(item.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
