
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, Mail, Lock, BookOpen } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Đăng nhập thất bại. Vui lòng kiểm tra lại."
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
          <span className="eyebrow">NỀN TẢNG HỌC TẬP TRỰC TUYẾN</span>
          <h1>Học tập mọi lúc, phát triển mỗi ngày.</h1>
          <p>
            Kết nối giảng viên và học viên trong một không gian học tập
            hiện đại, tiện lợi và hiệu quả.
          </p>

          <div className="visual-feature">
            <BookOpen size={21} />
            <span>Khóa học và tài liệu được quản lý tập trung</span>
          </div>
          <div className="visual-feature">
            <GraduationCap size={21} />
            <span>Theo dõi tiến độ và kết quả học tập</span>
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="mobile-brand">
            <GraduationCap size={32} />
            <strong>OnlineClassroom</strong>
          </div>

          <span className="eyebrow">CHÀO MỪNG TRỞ LẠI</span>
          <h2>Đăng nhập</h2>
          <p className="muted">Đăng nhập để tiếp tục sử dụng hệ thống.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <label>Email</label>
          <div className="input-icon">
            <Mail size={19} />
            <input
              type="email"
              placeholder="Nhập địa chỉ email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Mật khẩu</label>
          <div className="input-icon">
            <Lock size={19} />
            <input
              type="password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>

          <p className="auth-bottom">
            Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
