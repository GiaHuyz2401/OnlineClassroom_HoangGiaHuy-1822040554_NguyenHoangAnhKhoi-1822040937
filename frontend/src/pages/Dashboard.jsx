
import { useEffect, useState } from "react";
import {
  BookOpen,
  Users,
  FolderOpen,
  Plus,
  Search,
  Trash2,
  Lock,
  Unlock,
  GraduationCap,
  FileText,
  ClipboardList,
  CheckCircle,
  Clock,
  Eye,
  X,
} from "lucide-react";

import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Dashboard() {
  const { user } = useAuth();

  const [active, setActive] = useState("overview");
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    category: "",
  });

  const [categoryName, setCategoryName] = useState("");

  const [materialForm, setMaterialForm] = useState({
    title: "",
    description: "",
    fileUrl: "",
  });

  const [assignmentForm, setAssignmentForm] = useState({
    title: "",
    description: "",
    dueDate: "",
  });

  const [submissionUrls, setSubmissionUrls] = useState({});

  const [gradeForms, setGradeForms] = useState({});

  const role = user?.role;

  const showMessage = (text) => {
    setMessage(text);
    setError("");
    setTimeout(() => setMessage(""), 3500);
  };

  const showError = (err) => {
    setError(
      err.response?.data?.message ||
      err.message ||
      "Đã xảy ra lỗi. Vui lòng thử lại."
    );
    setMessage("");
  };

  const loadData = async () => {
    try {
      if (role === "admin") {
        const [userRes, categoryRes] = await Promise.all([
          api.get("/users"),
          api.get("/categories"),
        ]);

        setUsers(Array.isArray(userRes.data) ? userRes.data : userRes.data.users || []);
        setCategories(
          Array.isArray(categoryRes.data)
            ? categoryRes.data
            : categoryRes.data.categories || []
        );
      }

      if (role === "teacher") {
        const [courseRes, categoryRes] = await Promise.all([
          api.get("/courses/my-courses"),
          api.get("/categories"),
        ]);

        setCourses(
          Array.isArray(courseRes.data)
            ? courseRes.data
            : courseRes.data.courses || []
        );

        setCategories(
          Array.isArray(categoryRes.data)
            ? categoryRes.data
            : categoryRes.data.categories || []
        );
      }

      if (role === "student") {
        const [courseRes, enrollmentRes] = await Promise.all([
          api.get("/courses"),
          api.get("/enrollments/my-enrollments"),
        ]);

        setCourses(
          Array.isArray(courseRes.data)
            ? courseRes.data
            : courseRes.data.courses || []
        );

        setEnrollments(
          Array.isArray(enrollmentRes.data)
            ? enrollmentRes.data
            : enrollmentRes.data.enrollments || []
        );
      }
    } catch (err) {
      showError(err);
    }
  };

  useEffect(() => {
    loadData();
  }, [role]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();

    try {
      await api.post("/courses", courseForm);
      setCourseForm({ title: "", description: "", category: "" });
      showMessage("Tạo khóa học thành công!");
      loadData();
    } catch (err) {
      showError(err);
    }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa khóa học này?")) return;

    try {
      await api.delete(`/courses/${id}`);
      showMessage("Đã xóa khóa học.");
      setSelectedCourse(null);
      loadData();
    } catch (err) {
      showError(err);
    }
  };

  const handleCourseStatus = async (course) => {
    try {
      const status = course.status === "published" ? "draft" : "published";

      await api.put(`/courses/${course._id}`, {
        ...course,
        status,
      });

      showMessage(
        status === "published"
          ? "Đã xuất bản khóa học."
          : "Đã chuyển khóa học về bản nháp."
      );

      loadData();
    } catch (err) {
      showError(err);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      await api.post("/enrollments", { course: courseId });
      showMessage("Đăng ký khóa học thành công!");
      loadData();
    } catch (err) {
      showError(err);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();

    try {
      await api.post("/categories", { name: categoryName });
      setCategoryName("");
      showMessage("Thêm danh mục thành công!");
      loadData();
    } catch (err) {
      showError(err);
    }
  };

  const handleLockUser = async (id, isActive) => {
    try {
      await api.put(`/users/${id}/${isActive ? "lock" : "unlock"}`);
      showMessage(isActive ? "Đã khóa tài khoản." : "Đã mở khóa tài khoản.");
      loadData();
    } catch (err) {
      showError(err);
    }
  };

  const loadCourseContent = async (course) => {
    setSelectedCourse(course);
    setMaterials([]);
    setAssignments([]);
    setSubmissions([]);

    try {
      const [materialRes, assignmentRes] = await Promise.all([
        api.get(`/materials/course/${course._id}`),
        api.get(`/assignments/course/${course._id}`),
      ]);

      setMaterials(
        Array.isArray(materialRes.data)
          ? materialRes.data
          : materialRes.data.materials || []
      );

      setAssignments(
        Array.isArray(assignmentRes.data)
          ? assignmentRes.data
          : assignmentRes.data.assignments || []
      );

      if (role === "teacher") {
        try {
          const submissionRes = await api.get(
            `/submissions/assignment/${assignmentRes.data?.[0]?._id || ""}`
          );

          setSubmissions(
            Array.isArray(submissionRes.data)
              ? submissionRes.data
              : submissionRes.data.submissions || []
          );
        } catch {
          setSubmissions([]);
        }
      }
    } catch (err) {
      showError(err);
    }
  };

  const handleCreateMaterial = async (e) => {
    e.preventDefault();

    try {
      await api.post("/materials", {
        ...materialForm,
        course: selectedCourse._id,
      });

      setMaterialForm({ title: "", description: "", fileUrl: "" });
      showMessage("Đã đăng tài liệu.");
      loadCourseContent(selectedCourse);
    } catch (err) {
      showError(err);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();

    try {
      await api.post("/assignments", {
        ...assignmentForm,
        course: selectedCourse._id,
      });

      setAssignmentForm({ title: "", description: "", dueDate: "" });
      showMessage("Đã tạo bài tập.");
      loadCourseContent(selectedCourse);
    } catch (err) {
      showError(err);
    }
  };

  const handleSubmitAssignment = async (assignmentId) => {
    try {
      const fileUrl = submissionUrls[assignmentId];

      if (!fileUrl) {
        setError("Vui lòng nhập đường dẫn bài làm.");
        return;
      }

      await api.post("/submissions", {
        assignment: assignmentId,
        fileUrl,
      });

      showMessage("Nộp bài thành công!");
      setSubmissionUrls((prev) => ({ ...prev, [assignmentId]: "" }));
    } catch (err) {
      showError(err);
    }
  };

  const handleLoadSubmissions = async (assignmentId) => {
    try {
      const response = await api.get(
        `/submissions/assignment/${assignmentId}`
      );

      setSubmissions(
        Array.isArray(response.data)
          ? response.data
          : response.data.submissions || []
      );
    } catch (err) {
      showError(err);
    }
  };

  const handleGrade = async (submissionId) => {
    try {
      const grade = gradeForms[submissionId] || {};

      await api.put(`/submissions/${submissionId}/grade`, {
        score: Number(grade.score),
        feedback: grade.feedback || "",
      });

      showMessage("Đã chấm điểm bài làm.");
      if (selectedCourse) loadCourseContent(selectedCourse);
    } catch (err) {
      showError(err);
    }
  };

  const isEnrolled = (courseId) =>
    enrollments.some(
      (item) =>
        (item.course?._id || item.course) === courseId
    );

  const filteredCourses = courses.filter((course) =>
    `${course.title} ${course.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const stats = [
    {
      label: role === "admin" ? "Tài khoản" : "Khóa học",
      value: role === "admin" ? users.length : courses.length,
      icon: role === "admin" ? Users : BookOpen,
    },
    {
      label: "Danh mục",
      value: categories.length,
      icon: FolderOpen,
    },
    {
      label: role === "student" ? "Đã đăng ký" : "Vai trò",
      value: role === "student" ? enrollments.length : role,
      icon: GraduationCap,
    },
  ];

  return (
    <Layout active={active} onNavigate={(page) => {
      setActive(page);
      setSelectedCourse(null);
    }}>
      <div className="welcome-row">
        <div>
          <span className="eyebrow">TRANG QUẢN LÝ</span>
          <h1>Xin chào, {user?.fullName || "bạn"}!</h1>
          <p className="muted">
            Chúc bạn có một ngày học tập và làm việc hiệu quả.
          </p>
        </div>
        <div className="welcome-icon">
          <GraduationCap size={34} />
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {active === "overview" && (
        <>
          <div className="stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="stat-card" key={stat.label}>
                  <div className="stat-icon"><Icon size={23} /></div>
                  <div>
                    <span>{stat.label}</span>
                    <strong>{stat.value}</strong>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="section-heading">
            <div>
              <h2>Hoạt động hệ thống</h2>
              <p className="muted">Các khu vực quản lý của bạn.</p>
            </div>
          </div>

          <div className="quick-grid">
            {role === "admin" && (
              <>
                <QuickCard
                  icon={Users}
                  title="Quản lý tài khoản"
                  text="Theo dõi, khóa và mở khóa tài khoản."
                  onClick={() => setActive("users")}
                />
                <QuickCard
                  icon={FolderOpen}
                  title="Danh mục khóa học"
                  text="Quản lý các danh mục trên hệ thống."
                  onClick={() => setActive("categories")}
                />
              </>
            )}

            {role === "teacher" && (
              <QuickCard
                icon={BookOpen}
                title="Quản lý khóa học"
                text="Tạo khóa học, tài liệu và bài tập."
                onClick={() => setActive("courses")}
              />
            )}

            {role === "student" && (
              <QuickCard
                icon={BookOpen}
                title="Khám phá khóa học"
                text="Tìm và đăng ký khóa học phù hợp."
                onClick={() => setActive("courses")}
              />
            )}
          </div>
        </>
      )}

      {active === "users" && role === "admin" && (
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Quản lý tài khoản</h2>
              <p className="muted">Danh sách người dùng trong hệ thống.</p>
            </div>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              placeholder="Tìm theo tên hoặc email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Người dùng</th>
                  <th>Email</th>
                  <th>Vai trò</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users
                  .filter((item) =>
                    `${item.fullName} ${item.email}`
                      .toLowerCase()
                      .includes(search.toLowerCase())
                  )
                  .map((item) => (
                    <tr key={item._id}>
                      <td>{item.fullName}</td>
                      <td>{item.email}</td>
                      <td><span className="tag">{item.role}</span></td>
                      <td>
                        <span className={`status ${item.isActive ? "status-active" : "status-locked"}`}>
                          {item.isActive ? "Hoạt động" : "Đã khóa"}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`btn btn-small ${item.isActive ? "btn-danger-light" : "btn-success-light"}`}
                          onClick={() => handleLockUser(item._id, item.isActive)}
                        >
                          {item.isActive ? <Lock size={15} /> : <Unlock size={15} />}
                          {item.isActive ? "Khóa" : "Mở khóa"}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {active === "categories" && role === "admin" && (
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Danh mục khóa học</h2>
              <p className="muted">Thêm và xem danh mục khóa học.</p>
            </div>
          </div>

          <form className="inline-form" onSubmit={handleCreateCategory}>
            <input
              placeholder="Nhập tên danh mục mới"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              required
            />
            <button className="btn btn-primary">
              <Plus size={17} /> Thêm danh mục
            </button>
          </form>

          <div className="category-list">
            {categories.map((item) => (
              <div className="category-item" key={item._id}>
                <FolderOpen size={19} />
                <span>{item.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {active === "courses" && !selectedCourse && (
        <>
          {role === "teacher" && (
            <section className="panel form-panel">
              <div className="section-heading">
                <div>
                  <h2>Tạo khóa học mới</h2>
                  <p className="muted">Nhập thông tin để tạo khóa học.</p>
                </div>
                <Plus size={22} />
              </div>

              <form onSubmit={handleCreateCourse}>
                <div className="form-grid">
                  <div>
                    <label>Tên khóa học</label>
                    <input
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                      placeholder="Ví dụ: Lập trình Web cơ bản"
                      required
                    />
                  </div>

                  <div>
                    <label>Danh mục</label>
                    <select
                      value={courseForm.category}
                      onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                      required
                    >
                      <option value="">Chọn danh mục</option>
                      {categories.map((item) => (
                        <option key={item._id} value={item._id}>{item.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <label>Mô tả khóa học</label>
                <textarea
                  rows="3"
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  placeholder="Giới thiệu nội dung khóa học..."
                />

                <button className="btn btn-primary">
                  <Plus size={17} /> Tạo khóa học
                </button>
              </form>
            </section>
          )}

          <div className="section-heading course-heading">
            <div>
              <h2>{role === "teacher" ? "Khóa học của tôi" : "Khám phá khóa học"}</h2>
              <p className="muted">
                {role === "teacher"
                  ? "Quản lý nội dung các khóa học do bạn tạo."
                  : "Chọn khóa học để bắt đầu hành trình học tập."}
              </p>
            </div>
            <div className="search-box compact-search">
              <Search size={17} />
              <input
                placeholder="Tìm khóa học..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="course-grid">
            {filteredCourses.map((course) => (
              <div className="course-card" key={course._id}>
                <div className="course-cover">
                  <BookOpen size={35} />
                  <span>{course.category?.name || "Khóa học"}</span>
                </div>

                <div className="course-card-body">
                  <span className={`status ${course.status === "published" ? "status-active" : "status-draft"}`}>
                    {course.status === "published" ? "Đã xuất bản" : "Bản nháp"}
                  </span>

                  <h3>{course.title}</h3>
                  <p>{course.description || "Chưa có mô tả cho khóa học này."}</p>

                  <div className="course-card-actions">
                    <button
                      className="btn btn-primary btn-small"
                      onClick={() => loadCourseContent(course)}
                    >
                      <Eye size={15} /> Xem chi tiết
                    </button>

                    {role === "teacher" && (
                      <>
                        <button
                          className="btn btn-small btn-light"
                          onClick={() => handleCourseStatus(course)}
                        >
                          {course.status === "published" ? "Ẩn khóa học" : "Xuất bản"}
                        </button>
                        <button
                          className="icon-button danger-icon"
                          onClick={() => handleDeleteCourse(course._id)}
                          title="Xóa khóa học"
                        >
                          <Trash2 size={17} />
                        </button>
                      </>
                    )}

                    {role === "student" && (
                      <button
                        className="btn btn-small btn-light"
                        disabled={isEnrolled(course._id)}
                        onClick={() => handleEnroll(course._id)}
                      >
                        {isEnrolled(course._id) ? "Đã đăng ký" : "Đăng ký"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredCourses.length === 0 && (
            <div className="empty-state">
              <BookOpen size={38} />
              <h3>Chưa có khóa học</h3>
              <p>Hiện chưa tìm thấy khóa học phù hợp.</p>
            </div>
          )}
        </>
      )}

      {selectedCourse && active === "courses" && (
        <section className="panel">
          <button
            className="btn btn-light btn-small back-button"
            onClick={() => setSelectedCourse(null)}
          >
            ← Quay lại danh sách
          </button>

          <div className="detail-heading">
            <div className="detail-icon"><BookOpen size={30} /></div>
            <div>
              <span className="eyebrow">CHI TIẾT KHÓA HỌC</span>
              <h2>{selectedCourse.title}</h2>
              <p className="muted">{selectedCourse.description}</p>
            </div>
          </div>

          {role === "teacher" && (
            <div className="content-management">
              <div className="subsection">
                <h3><FileText size={19} /> Đăng tài liệu học tập</h3>
                <form onSubmit={handleCreateMaterial}>
                  <label>Tên tài liệu</label>
                  <input
                    value={materialForm.title}
                    onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })}
                    required
                  />
                  <label>Mô tả</label>
                  <textarea
                    rows="2"
                    value={materialForm.description}
                    onChange={(e) => setMaterialForm({ ...materialForm, description: e.target.value })}
                  />
                  <label>Đường dẫn tài liệu</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={materialForm.fileUrl}
                    onChange={(e) => setMaterialForm({ ...materialForm, fileUrl: e.target.value })}
                    required
                  />
                  <button className="btn btn-primary btn-small">Đăng tài liệu</button>
                </form>
              </div>

              <div className="subsection">
                <h3><ClipboardList size={19} /> Tạo bài tập</h3>
                <form onSubmit={handleCreateAssignment}>
                  <label>Tên bài tập</label>
                  <input
                    value={assignmentForm.title}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
                    required
                  />
                  <label>Mô tả bài tập</label>
                  <textarea
                    rows="2"
                    value={assignmentForm.description}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
                  />
                  <label>Hạn nộp</label>
                  <input
                    type="datetime-local"
                    value={assignmentForm.dueDate}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })}
                  />
                  <button className="btn btn-primary btn-small">Tạo bài tập</button>
                </form>
              </div>
            </div>
          )}

          <div className="detail-columns">
            <div className="subsection">
              <h3><FileText size={19} /> Tài liệu học tập</h3>
              {materials.length === 0 && <p className="muted">Chưa có tài liệu.</p>}
              {materials.map((item) => (
                <div className="resource-item" key={item._id}>
                  <FileText size={19} />
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                    {item.fileUrl && (
                      <a href={item.fileUrl} target="_blank" rel="noreferrer">
                        Mở tài liệu
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="subsection">
              <h3><ClipboardList size={19} /> Bài tập</h3>
              {assignments.length === 0 && <p className="muted">Chưa có bài tập.</p>}

              {assignments.map((item) => (
                <div className="assignment-item" key={item._id}>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                  {item.dueDate && (
                    <span className="due-date">
                      <Clock size={14} /> Hạn nộp: {new Date(item.dueDate).toLocaleString("vi-VN")}
                    </span>
                  )}

                  {role === "student" && (
                    <div className="submission-form">
                      <input
                        type="url"
                        placeholder="Dán đường dẫn bài làm..."
                        value={submissionUrls[item._id] || ""}
                        onChange={(e) =>
                          setSubmissionUrls({
                            ...submissionUrls,
                            [item._id]: e.target.value,
                          })
                        }
                      />
                      <button
                        className="btn btn-primary btn-small"
                        onClick={() => handleSubmitAssignment(item._id)}
                      >
                        Nộp bài
                      </button>
                    </div>
                  )}

                  {role === "teacher" && (
                    <button
                      className="btn btn-light btn-small"
                      onClick={() => handleLoadSubmissions(item._id)}
                    >
                      Xem bài nộp
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {role === "teacher" && (
            <div className="subsection submissions-section">
              <h3><CheckCircle size={19} /> Bài làm của học viên</h3>

              {submissions.length === 0 && (
                <p className="muted">Chọn “Xem bài nộp” ở bài tập để xem danh sách.</p>
              )}

              {submissions.map((item) => (
                <div className="submission-card" key={item._id}>
                  <div>
                    <strong>
                      {item.student?.fullName || item.student?.email || "Học viên"}
                    </strong>
                    <p>
                      <a href={item.fileUrl} target="_blank" rel="noreferrer">
                        Mở bài làm
                      </a>
                    </p>
                    <span className="muted">
                      {item.score !== undefined && item.score !== null
                        ? `Điểm: ${item.score}`
                        : "Chưa chấm điểm"}
                    </span>
                  </div>

                  <div className="grade-form">
                    <input
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      placeholder="Điểm"
                      value={gradeForms[item._id]?.score ?? ""}
                      onChange={(e) =>
                        setGradeForms({
                          ...gradeForms,
                          [item._id]: {
                            ...gradeForms[item._id],
                            score: e.target.value,
                          },
                        })
                      }
                    />
                    <input
                      placeholder="Nhận xét"
                      value={gradeForms[item._id]?.feedback ?? ""}
                      onChange={(e) =>
                        setGradeForms({
                          ...gradeForms,
                          [item._id]: {
                            ...gradeForms[item._id],
                            feedback: e.target.value,
                          },
                        })
                      }
                    />
                    <button
                      className="btn btn-primary btn-small"
                      onClick={() => handleGrade(item._id)}
                    >
                      Chấm điểm
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {active === "courses" && role === "student" && (
        <div className="info-note">
          <CheckCircle size={18} />
          <span>
            Bạn có thể đăng ký khóa học, mở tài liệu và nộp bài tập sau khi đăng ký.
          </span>
        </div>
      )}
    </Layout>
  );
}

function QuickCard({ icon: Icon, title, text, onClick }) {
  return (
    <button className="quick-card" onClick={onClick}>
      <div className="quick-icon"><Icon size={24} /></div>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <span className="quick-arrow">→</span>
    </button>
  );
}
