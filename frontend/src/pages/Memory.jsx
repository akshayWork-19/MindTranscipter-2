import { useState } from "react";
import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";
import { api } from "@/services/api";
import Navbar from "@/components/Navbar";
import { Brain, Search, Loader2, Sparkles } from 'lucide-react';

export default function Memory() {
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { token } = useContext(AuthContext);

    const handleAsk = async (e) => {
        e.preventDefault();
        if (!question.trim()) return;
        setLoading(true);
        setAnswer(null);
        setError('');

        const result = await api.askMemory(token, question);
        if (result.error) {
            setError(result.error);
        } else {
            setAnswer(result);
        }
        setLoading(false);
    }

    const exampleQuesitons = [
        "What topics did we discuss last session?",
        "Summarize what I recorded about the project meeting.",
        "What action items came up in my sessions?",
    ]

    return (
        <div className="page-layout">
            <Navbar />
            <main className="memory-page">
                <div className="memory-header">
                    <Brain size={40} className="memory-icon" />
                    <h1>AI Memory Recall</h1>
                    <p>Ask anything about your past sessions. Powered by Cognee</p>
                </div>

                <form className="memory-form" onSubmit={handleAsk}>
                    <div className="memory-input-wrap">
                        <input
                            type="text"
                            className="memory-input"
                            placeholder="What was discussed in my last meeting?"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            disabled={loading}
                        />
                        <button type="submit" className="memory-search-btn" disabled={loading || !question.trim()}>
                            {loading ? <Loader2 size={18} className="spin" /> : <Search size={18} />}
                        </button>
                    </div>
                </form>

                <div className="example-questions">
                    <p className="examples-label">
                        Try asking:
                    </p>
                    <div className="example-list">
                        {exampleQuesitons.map((q) => (
                            <button key={q} className="example-chip" onClick={() => setQuestion(q)}>{q}</button>
                        ))}
                    </div>
                </div>

                {error && <div className="memory-error">{error}</div>}
                {answer && (
                    <div className="memory-answer">
                        <div className="answer-header">
                            <Sparkles size={18} />
                            <span>Answer from your memories</span>
                        </div>
                        <div className="answer-body">
                            <p>{answer.answer}</p>
                        </div>
                        {answer.retrievedContext?.length > 0 && (
                            <div className="answer-sources">
                                <p className="sources-label">Sources retrieved by Cognee:</p>
                                {answer.retrievedContext.map((ctx, i) => (
                                    <div key={i} className="source-chip">
                                        {typeof ctx === 'string' ? ctx : JSON.stringify(ctx).slice(0, 120) + '...'}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}


            </main>

        </div>
    )
}