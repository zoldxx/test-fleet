import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import Employees from "./Employees";
import Devices from "./Devices";
import "./index.css";

function Layout({ children }) {
  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white shadow-lg flex flex-col border-r border-gray-200">
        <div className="p-6 text-2xl font-bold text-gray-800 border-b border-gray-200">
          Dashboard
        </div>
        <nav className="flex-1 p-4">
          <ul className="space-y-4">
            <li>
              <NavLink
                to="/employees"
                className={({ isActive }) =>
                  `flex items-center px-4 py-2 rounded-lg hover:bg-gray-100 transition ${
                    isActive ? "bg-blue-100 font-semibold text-blue-600" : "text-gray-700"
                  }`
                }
              >
                Employees
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/devices"
                className={({ isActive }) =>
                  `flex items-center px-4 py-2 rounded-lg hover:bg-gray-100 transition ${
                    isActive ? "bg-blue-100 font-semibold text-blue-600" : "text-gray-700"
                  }`
                }
              >
                Devices
              </NavLink>
            </li>
          </ul>
        </nav>
      </aside>

      <main className="flex-1 p-8 overflow-auto flex justify-center items-start bg-white">
        <div className="max-w-4xl w-full">{children}</div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route
          path="/employees"
          element={
            <Layout>
              <Employees />
            </Layout>
          }
        />
        <Route
          path="/devices"
          element={
            <Layout>
              <Devices />
            </Layout>
          }
        />
        <Route
          path="*"
          element={
            <Layout>
              <h1 className="text-3xl font-bold text-center text-gray-800">Welcome to your Dashboard 🚀</h1>
              <p className="mt-2 text-center text-gray-600">
                Select a section in the sidebar.
              </p>
            </Layout>
          }
        />
      </Routes>
    </Router>
  );
}
