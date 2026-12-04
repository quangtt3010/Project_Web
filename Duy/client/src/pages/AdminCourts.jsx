import { useEffect, useMemo, useState } from "react";
import api from "../api.js";
import CourtModal, { SPORTS } from "../components/CourtModal.jsx";

export default function AdminCourts() {
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sportFilter, setSportFilter] = useState("");
  const [modal, setModal] = useState({ open: false, court: null });
  const [modalError, setModalError] = useState("");
  const [toast, setToast] = useState(null); // { type: "ok" | "err", text }

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    try {
      setCourts((await api.get("/courts")).data);
    } catch {
      showToast("err", "Không tải được danh sách sân (server đã chạy chưa?)");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Lọc phía client theo tên/địa chỉ + môn
  const filtered = useMemo(
    () =>
      courts.filter(
        (c) =>
          (c.name + " " + c.location).toLowerCase().includes(search.toLowerCase()) &&
          (!sportFilter || c.sportType === sportFilter)
      ),
    [courts, search, sportFilter]
  );

  const stats = {
    total: courts.length,
    active: courts.filter((c) => c.status === "active").length,
    maintenance: courts.filter((c) => c.status === "maintenance").length,
  };

  const openAdd = () => { setModalError(""); setModal({ open: true, court: null }); };
  const openEdit = (court) => { setModalError(""); setModal({ open: true, court }); };
  const closeModal = () => setModal({ open: false, court: null });

  const handleSave = async (data) => {
    try {
      if (modal.court) await api.put(`/courts/${modal.court._id}`, data);
      else await api.post("/courts", data);
      closeModal();
      showToast("ok", modal.court ? "Đã cập nhật sân" : "Đã thêm sân mới");
      load();
    } catch (err) {
      const d = err.response?.data;
      setModalError(d?.errors?.join(", ") || d?.message || "Có lỗi xảy ra");
    }
  };

  const handleDelete = async (court) => {
    if (!window.confirm(`Xóa "${court.name}"?`)) return;
    try {
      await api.delete(`/courts/${court._id}`);
      showToast("ok", "Đã xóa sân");
      load();
    } catch (err) {
      showToast("err", err.response?.data?.message || "Không xóa được");
    }
  };

  return (
    <div className="card">
      <div className="page-head">
        <h2>Quản lý sân</h2>
        <button onClick={openAdd}>+ Thêm sân</button>
      </div>

      <div className="stats">
        <div className="stat"><span>{stats.total}</span>Tổng số sân</div>
        <div className="stat"><span>{stats.active}</span>Đang hoạt động</div>
        <div className="stat"><span>{stats.maintenance}</span>Đang bảo trì</div>
      </div>

      <div className="filters">
        <input placeholder="Tìm theo tên hoặc địa chỉ..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={sportFilter} onChange={(e) => setSportFilter(e.target.value)}>
          <option value="">Tất cả môn</option>
          {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Tên sân</th><th>Môn</th><th>Địa chỉ</th><th>Giá/giờ</th><th>Trạng thái</th><th></th></tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="6" className="center">Đang tải...</td></tr>}
            {!loading && filtered.length === 0 && <tr><td colSpan="6" className="center">Không có sân nào</td></tr>}
            {filtered.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td>{c.sportType}</td>
                <td>{c.location}</td>
                <td>{c.pricePerHour.toLocaleString("vi-VN")}đ</td>
                <td><span className={`badge ${c.status}`}>{c.status === "active" ? "Hoạt động" : "Bảo trì"}</span></td>
                <td className="actions">
                  <button onClick={() => openEdit(c)}>Sửa</button>
                  <button className="danger" onClick={() => handleDelete(c)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal.open && <CourtModal court={modal.court} onSave={handleSave} onClose={closeModal} error={modalError} />}
      {toast && <div className={`toast ${toast.type}`}>{toast.text}</div>}
    </div>
  );
}
