import TestConnection from "./pages/TestConnection";
import {
  Link,
  Navigate,
  Route,
  Routes,
} from "react-router";

import BlogList from "./pages/BlogList";
import CreateBlog from "./pages/createblog";
import EditBlog from "./pages/editBlog";
import BlogDetails from "./pages/BlogDetail";


const App = () => {
  return (

    
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to="/admin/blogs"
            replace
          />
        }
      />

      <Route
  path="/test-connection"
  element={<TestConnection />}
/>

      <Route
        path="/admin/*"
        element={<AdminLayout />}
      />

      <Route
        path="/blog/:slug"
        element={<BlogDetails />}
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/admin/blogs"
            replace
          />
        }
      />
    </Routes>
  );
};


const AdminLayout = () => {
  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div>
          <h2 className="sidebar-logo">
            Blog Admin
          </h2>

          <nav className="sidebar-nav">
            <Link to="/admin/blogs">
              All Blogs
            </Link>

            <Link to="/admin/blogs/create">
              Create Blog
            </Link>
          </nav>
        </div>

        <p className="sidebar-footer">
          Fastigo Blog Panel
        </p>
      </aside>

      <main className="admin-content">
        <Routes>
          <Route
            index
            element={
              <Navigate
                to="blogs"
                replace
              />
            }
          />

          <Route
            path="blogs"
            element={<BlogList />}
          />

          <Route
            path="blogs/create"
            element={<CreateBlog />}
          />

          <Route
            path="blogs/edit/:slug"
            element={<EditBlog />}
          />
        </Routes>
      </main>
    </div>
  );
};

export default App;