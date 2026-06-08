import "../dlx-design.css";
import ManagerSidebar from "./ManagerSidebar";

export default function ManagerLayout({ children, pageTitle, subtitle }) {
  return (
    <div className="dlx-layout">
      <ManagerSidebar />
      <div className="dlx-main">
        {pageTitle && (
          <div className="dlx-topbar">
            <div>
              <div className="dlx-topbar-title">{pageTitle}</div>
              {subtitle && <div className="dlx-topbar-sub">{subtitle}</div>}
            </div>
          </div>
        )}
        <div className="dlx-content">{children}</div>
      </div>
    </div>
  );
}
