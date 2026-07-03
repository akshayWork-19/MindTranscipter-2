import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "@/context/AuthContext";
import { api } from "@/services/api";
import Navbar from "@/components/Navbar";
import { Clock, Plus, ChevronRight, FileText, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Session() {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState(false);
    const { token } = useContext(AuthContext);
    const navigate = useNavigate();

    const fetchSessions = async () => {
        setLoading(true);
        const data = await api.getSessions(token);
        if (!data.error) setSessions(data);
        setLoading(false);
    }

    useEffect(() => {
        fetchSessions();
    }, []);

    const handleNewSession = async () => {
        setCreating(true);
        const session = await api.createSession(token);
        if (!session.error) {
            navigate('/', {
                state: {
                    sessionId: session._id
                }
            });
        }
        setCreating(false);
    }

    const handleDeleteSession = async (sessionId, e) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this session? It will be removed from this list, but memory data may persist in Cognee.")) return;
        
        const res = await api.deleteSession(token, sessionId);
        if (!res.error) {
            toast.success("Session deleted");
            setSessions(sessions.filter(s => s._id !== sessionId));
        } else {
            toast.error("Failed to delete session");
        }
    }

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            dateStyle: 'medium',
            // timeStyle: 'short'
        })
    }

    return (
        <div className="page-layout">
            <Navbar />
            <main className="sessions-page">
                <div className="sessions-header">
                    <div>
                        <h1>Your Sessions</h1>
                        <p>All your transcription sessions,with AI-generated Summaries.</p>
                    </div>
                    <button className="btn-primary" onClick={handleNewSession} disabled={creating}>
                        <Plus size={16} />
                        {creating ? 'creating..' : 'New sessions'}
                    </button>
                </div>

                {loading ? (
                    <div className="sessions-loading">
                        <div className="spinner">
                            <p>Loading sessions...</p>
                        </div>
                    </div>
                ) : sessions.length === 0 ? (
                    <div className="sessions-empty">
                        <FileText size={48} className="empty-icon" />
                        <h3>No sessions yet</h3>
                        <p>Start your first transcription session!</p>
                        <button className="btn-primary" onClick={handleNewSession}>
                            <Plus size={16} /> Start Session
                        </button>
                    </div>
                ) : (
                    <div className="sessions-grid">
                        {sessions.map((session) => (
                            <div key={session._id} className="session-card">
                                <div className="session-card-header">
                                    <span className="session-id">
                                        #{session._id.slice(-6).toUpperCase()}
                                    </span>
                                    <span className="session-date">
                                        <Clock size={12} />
                                        {formatDate(session.createdAt)}
                                    </span>
                                </div>
                                <div className="session-summary">
                                    {session.summary
                                        ? <p>{session.summary}</p>
                                        : <p className="no-summary">No summary yet — session may still be in progress.</p>
                                    }
                                </div>
                                <div className="session-card-footer">
                                    <span className="session-chars">
                                        {session.content?.length || 0} chars recorded
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            className="session-delete-btn"
                                            onClick={(e) => handleDeleteSession(session._id, e)}
                                            title="Delete Session"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                        <button
                                            className="session-open-btn"
                                            onClick={() => navigate('/', { state: { sessionId: session._id } })}
                                        >
                                            Open <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    )


}