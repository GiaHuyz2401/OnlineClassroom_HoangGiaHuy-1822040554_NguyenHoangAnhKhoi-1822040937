
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, User, Mail, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "student",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await register(form);
      setSuccess("Đăng ký thành công. Đang chuyển đến trang đăng nhập...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Đăng ký thất bại. Vui lòng kiểm tra thông tin."
      );
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="brand">
          <GraduationCap size={34} />
          <span>OnlineClassroom</span>
        </div>

        <div className="visual-content">
          <span className="eyebrow">BẮT ĐẦU HÀNH TRÌNH</span>
          <h1>Mở rộng kiến thức, chinh phục mục tiêu.</h1>
          <p>
            Tạo tài khoản để tham gia các khóa học và trải nghiệm
            môi trường học tập trực tuyến.
          </p>
        </div>
      </div>

      <div className="auth-form-side">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="mobile-brand">
            <GraduationCap size={32} />
            <strong>OnlineClassroom</strong>
          </div>

          <span className="eyebrow">THAM GIA CÙNG CHÚNG TÔI</span>
          <h2>Tạo tài khoản</h2>
          <p className="muted">Điền thông tin để đăng ký tài khoản mới.</p>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <label>Họ và tên</label>
          <div className="input-icon">
            <User size={19} />
            <input
              name="fullName"
              placeholder="Nhập họ và tên"
              value={form.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <label>Email</label>
          <div className="input-icon">
            <Mail size={19} />
            <input
              type="email"
              name="email"
              placeholder="Nhập email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Mật khẩu</label>
          <div className="input-icon">
            <Lock size={19} />
            <input
              type="password"
              name="password"
              placeholder="Tạo mật khẩu"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
            />
          </div>

          <label>Loại tài khoản</label>
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="student">Học viên</option>
            <option value="teacher">Giảng viên</option>
          </select>

          <button className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Đang đăng ký..." : "Đăng ký"}
          </button>

          <p className="auth-bottom">
            Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
