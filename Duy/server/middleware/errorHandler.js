export const errorHandler = (err, req, res, next) => {
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "ID không hợp lệ" });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "Dữ liệu đã tồn tại (trùng tên sân)" });
  }
  console.error(err);
  res.status(500).json({ message: "Lỗi máy chủ" });
};
