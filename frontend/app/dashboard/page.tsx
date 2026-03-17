"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../components/AuthContext";
import { useToast } from "../../components/ToastContext";
import { useApiClient } from "../../lib/apiClient";
import { useRouter } from "next/navigation";

type Task = {
  id: number;
  title: string;
  description?: string | null;
  status: "pending" | "completed";
  createdAt: string;
  updatedAt: string;
};

type TasksResponse = {
  data: Task[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { showError, showSuccess } = useToast();
  const { request } = useApiClient();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(8);
  const [statusFilter, setStatusFilter] = useState<"" | "pending" | "completed">("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const [meta, setMeta] = useState<{ total: number; totalPages: number }>({ total: 0, totalPages: 1 });

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [user, router]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("pageSize", String(pageSize));
    if (statusFilter) params.set("status", statusFilter);
    if (search) params.set("search", search);
    return params.toString();
  }, [page, pageSize, statusFilter, search]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await request<TasksResponse>(`/tasks?${queryString}`);
      setTasks(res.data);
      setMeta({ total: res.total, totalPages: res.totalPages });
    } catch (err: any) {
      showError(err.message ?? "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadTasks();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString, user]);

  const resetForm = () => {
    setEditingTask(null);
    setTitle("");
    setDescription("");
  };

  const startEdit = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description ?? "");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (editingTask) {
        await request<Task>(`/tasks/${editingTask.id}`, {
          method: "PATCH",
          body: JSON.stringify({ title, description }),
        });
        showSuccess("Task updated");
      } else {
        await request<Task>("/tasks", {
          method: "POST",
          body: JSON.stringify({ title, description }),
        });
        showSuccess("Task created");
      }
      resetForm();
      await loadTasks();
    } catch (err: any) {
      showError(err.message ?? "Failed to save task");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (task: Task) => {
    try {
      await request<Task>(`/tasks/${task.id}/toggle`, { method: "POST" });
      showSuccess("Task status updated");
      await loadTasks();
    } catch (err: any) {
      showError(err.message ?? "Failed to toggle task");
    }
  };

  const handleDelete = async (task: Task) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await request<void>(`/tasks/${task.id}`, { method: "DELETE" });
      showSuccess("Task deleted");
      await loadTasks();
    } catch (err: any) {
      showError(err.message ?? "Failed to delete task");
    }
  };

  const pendingCount = tasks.filter((t) => t.status === "pending").length;
  const completedCount = tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="card card-wide">
      <div className="card-header">
        <div>
          <div className="card-title">Your tasks</div>
          <div className="card-subtitle">
            Stay on top of your day, {user?.name || user?.email}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.35rem" }}>
          <div style={{ display: "flex", gap: "0.4rem", fontSize: "0.75rem" }}>
            <span className="badge-counter">Open: {pendingCount}</span>
            <span className="badge-counter">Done: {completedCount}</span>
          </div>
          <button className="secondary-button" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <div className="tasks-layout">
        <div>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label" htmlFor="title">
                Title
              </label>
              <input
                id="title"
                className="input-field"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Prepare project report"
                required
              />
            </div>
            <div className="input-group">
              <label className="input-label" htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                className="input-field"
                style={{ minHeight: "80px", resize: "vertical" }}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional details, links, or notes"
              />
            </div>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <button type="submit" className="primary-button" disabled={saving}>
                {saving ? "Saving..." : editingTask ? "Save changes" : "Add task"}
              </button>
              {editingTask && (
                <button type="button" className="secondary-button" onClick={resetForm}>
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </div>

        <div>
          <div className="filters-row">
            <input
              className="input-field"
              placeholder="Search by title..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <select
              className="select-field"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="task-list">
            {loading ? (
              <div style={{ fontSize: "0.9rem", color: "#9ca3af" }}>Loading tasks...</div>
            ) : tasks.length === 0 ? (
              <div style={{ fontSize: "0.9rem", color: "#9ca3af" }}>No tasks found.</div>
            ) : (
              tasks.map((task) => (
                <div key={task.id} className="task-item">
                  <div style={{ flex: 1 }}>
                    <div className="task-title">{task.title}</div>
                    {task.description && <div className="task-description">{task.description}</div>}
                    <div className="task-meta">
                      <span
                        className={`task-chip ${
                          task.status === "completed" ? "chip-completed" : "chip-pending"
                        }`}
                      >
                        {task.status === "completed" ? "Completed" : "Pending"}
                      </span>
                      <span style={{ color: "#6b7280" }}>
                        {new Date(task.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="task-actions">
                    <button className="secondary-button" onClick={() => handleToggle(task)}>
                      {task.status === "completed" ? "Mark pending" : "Mark done"}
                    </button>
                    <button className="secondary-button" onClick={() => startEdit(task)}>
                      Edit
                    </button>
                    <button className="danger-button" onClick={() => handleDelete(task)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="pagination">
            <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Previous
            </button>
            <span>
              Page {page} of {meta.totalPages} &middot; {meta.total} tasks
            </span>
            <button
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

