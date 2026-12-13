
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Users,
  LogOut,
  FolderOpen,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children, active, onNavigate }) {
  const { user, logout } = useAuth();

  const role = user?.role;
  const roleName =
    role === "admin"
      ? "Quản trị viên"
      : role === "teacher"
      ? "Giảng viên"
      : "Học viên";

  const menus = [
    { id: "overview", label: "Tổng quan", icon: LayoutDashboard },
    ...(role === "admin"
      ? [
          { id: "users", label: "Quản lý tài khoản", icon: Users },
          { id: "categories", label: "Danh mục khóa học", icon: FolderOpen },
        ]
      : []),
    ...(role === "teacher"
      ? [{ id: "courses", label: "Quản lý khóa học", icon: BookOpen }]
      : []),
    ...(role === "student"
      ? [{ id: "courses", label: "Khám phá khóa học", icon: BookOpen }]
      : []),
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>
          <span>OnlineClassroom</span>
        </div>

        <div className="sidebar-section">MENU CHÍNH</div>

        <nav className="sidebar-menu">
          {menus.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`menu-item ${active === item.id ? "active" : ""}`}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">
              {(user?.fullName || "U").charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-info">
              <strong>{user?.fullName || "Người dùng"}</strong>
              <span>{roleName}</span>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            <LogOut size={18} />
            Đăng xuất
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-label">KHÔNG GIAN HỌC TẬP</span>
            <h2>Online Classroom</h2>
          </div>

          <div className="topbar-profile">
            <div className="avatar avatar-small">
              {(user?.fullName || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user?.fullName || "Người dùng"}</strong>
              <span>{roleName}</span>
            </div>
          </div>
        </header>

        <section className="page-content">{children}</section>
      </main>
    </div>
  );
}
