import { useState } from "react";

export const SPORTS = ["bóng đá", "cầu lông", "tennis", "bóng rổ", "pickleball"];
const empty = { name: "", sportType: SPORTS[0], location: "", pricePerHour: "", status: "active", description: "" };

// Popup thêm / sửa sân. court = null → thêm mới
export default function CourtModal({ court, onSave, onClose, error }) {
  const [form, setForm] = useState(
    court
      ? { name: court.name, sportType: court.sportType, location: court.location,
          pricePerHour: court.pricePerHour, status: court.status, description: court.description || "" }
      : empty
  );

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form, pricePerHour: Number(form.pricePerHour) });
  };

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h3>{court ? "Sửa sân" : "Thêm sân mới"}</h3>
        {error && <p className="error">{error}</p>}

        <label>Tên sân
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>Môn thể thao
          <select name="sportType" value={form.sportType} onChange={handleChange}>
            {SPORTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>Địa chỉ
          <input name="location" value={form.location} onChange={handleChange} required />
        </label>
        <label>Giá/giờ (VNĐ)
          <input name="pricePerHour" type="number" min="0" value={form.pricePerHour} onChange={handleChange} required />
        </label>
        <label>Trạng thái
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="active">Hoạt động</option>
            <option value="maintenance">Bảo trì</option>
          </select>
        </label>
        <label>Mô tả
          <textarea name="description" rows="3" value={form.description} onChange={handleChange} />
        </label>

        <div className="form-actions">
          <button type="submit">{court ? "Lưu thay đổi" : "Thêm sân"}</button>
          <button type="button" className="secondary" onClick={onClose}>Hủy</button>
        </div>
      </form>
    </div>
  );
}
